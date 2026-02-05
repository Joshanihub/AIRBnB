/**
 * Booking Service
 * Handles all booking-related business logic with atomic operations
 * Prevents double-booking using database locks
 */

import { PrismaClient, BookingStatus, PropertyStatus } from '@prisma/client';
import { CreateBookingInput } from '../validation/schemas';
import { nanoid } from 'nanoid';
import { addDays, differenceInDays } from 'date-fns';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';

const prisma = new PrismaClient();

export class BookingService {
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  /**
   * Create a new booking with atomic transaction
   * Prevents double-booking using SELECT FOR UPDATE
   */
  async createBooking(userId: string, input: CreateBookingInput) {
    return await prisma.$transaction(async (tx) => {
      // 1. Verify property exists and is published
      const property = await tx.property.findUnique({
        where: { id: input.propertyId },
        include: { host: true }
      });

      if (!property) {
        throw new Error('Property not found');
      }

      if (property.status !== PropertyStatus.PUBLISHED) {
        throw new Error('Property is not available for booking');
      }

      // 2. Verify property is not the user's own
      if (property.host.userId === userId) {
        throw new Error('Cannot book your own property');
      }

      // 3. Calculate nights
      const nights = differenceInDays(input.checkOut, input.checkIn);

      if (nights < property.minimumStay) {
        throw new Error(`Minimum stay is ${property.minimumStay} nights`);
      }

      if (property.maximumStay && nights > property.maximumStay) {
        throw new Error(`Maximum stay is ${property.maximumStay} nights`);
      }

      // 4. Verify total guests doesn't exceed limit
      const totalGuests = input.adults + input.children;
      if (totalGuests > property.maxGuests) {
        throw new Error(`Property can accommodate maximum ${property.maxGuests} guests`);
      }

      // 5. Check availability with row lock to prevent race conditions
      const unavailableDates = await tx.$queryRaw<{ date: Date }[]>`
        SELECT date
        FROM availability
        WHERE property_id = ${input.propertyId}
          AND date >= ${input.checkIn}::date
          AND date < ${input.checkOut}::date
          AND is_available = false
        FOR UPDATE
      `;

      if (unavailableDates.length > 0) {
        throw new Error('Selected dates are not available');
      }

      // 6. Check for conflicting bookings with row lock
      const conflictingBookings = await tx.$queryRaw<{ id: string }[]>`
        SELECT id
        FROM bookings
        WHERE property_id = ${input.propertyId}
          AND status NOT IN ('CANCELLED', 'REFUNDED')
          AND (
            (check_in < ${input.checkOut}::date AND check_out > ${input.checkIn}::date)
          )
        FOR UPDATE
      `;

      if (conflictingBookings.length > 0) {
        throw new Error('Property is already booked for selected dates');
      }

      // 7. Calculate pricing
      const pricePerNight = property.pricePerNight.toNumber();
      const subtotal = pricePerNight * nights;
      const cleaningFee = property.cleaningFee.toNumber();
      const serviceFee = property.serviceFee.toNumber();
      const tax = (subtotal + cleaningFee + serviceFee) * 0.1; // 10% tax
      const totalAmount = subtotal + cleaningFee + serviceFee + tax;

      // Platform takes 15% fee
      const platformFee = totalAmount * 0.15;
      const hostEarnings = totalAmount - platformFee;

      // 8. Generate unique confirmation code
      const confirmationCode = nanoid(10).toUpperCase();

      // 9. Create booking
      const booking = await tx.booking.create({
        data: {
          propertyId: input.propertyId,
          userId,
          hostId: property.hostId,
          checkIn: input.checkIn,
          checkOut: input.checkOut,
          nights,
          adults: input.adults,
          children: input.children,
          infants: input.infants,
          pets: input.pets,
          pricePerNight,
          subtotal,
          cleaningFee,
          serviceFee,
          tax,
          totalAmount,
          hostEarnings,
          platformFee,
          currency: property.currency,
          confirmationCode,
          specialRequests: input.specialRequests,
          status: BookingStatus.PENDING_PAYMENT
        },
        include: {
          property: {
            include: {
              host: {
                include: {
                  user: true
                }
              }
            }
          },
          user: true
        }
      });

      // 10. Block dates in availability calendar
      const datesToBlock = [];
      let currentDate = new Date(input.checkIn);
      while (currentDate < input.checkOut) {
        datesToBlock.push(new Date(currentDate));
        currentDate = addDays(currentDate, 1);
      }

      await tx.availability.createMany({
        data: datesToBlock.map(date => ({
          propertyId: input.propertyId,
          date,
          isAvailable: false,
          notes: `Blocked by booking ${confirmationCode}`
        })),
        skipDuplicates: true
      });

      // 11. Create audit log
      await this.auditService.log({
        actorId: userId,
        actorRole: 'CLIENT',
        action: 'CREATE',
        targetType: 'booking',
        targetId: booking.id,
        metadata: { confirmationCode },
        ipAddress: '',
        userAgent: ''
      });

      return booking;
    });
  }

  /**
   * Get booking by ID with authorization check
   */
  async getBooking(bookingId: string, userId: string, userRole: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        property: {
          include: {
            host: {
              include: {
                user: true
              }
            }
          }
        },
        user: true,
        payments: true,
        review: true
      }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Authorization check
    const isOwner = booking.userId === userId;
    const isHost = booking.property.host.userId === userId;
    const isAdmin = userRole === 'SUPER_ADMIN';

    if (!isOwner && !isHost && !isAdmin) {
      throw new Error('Unauthorized to view this booking');
    }

    return booking;
  }

  /**
   * Cancel booking with refund calculation
   */
  async cancelBooking(bookingId: string, userId: string, reason: string) {
    return await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          property: true,
          payments: true
        }
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new Error('Unauthorized to cancel this booking');
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new Error('Booking is already cancelled');
      }

      if (booking.status === BookingStatus.CHECKED_IN || booking.status === BookingStatus.CHECKED_OUT) {
        throw new Error('Cannot cancel booking after check-in');
      }

      // Calculate refund based on cancellation policy
      const daysUntilCheckIn = differenceInDays(booking.checkIn, new Date());
      let refundPercentage = 0;

      if (daysUntilCheckIn >= 14) {
        refundPercentage = 100; // Full refund
      } else if (daysUntilCheckIn >= 7) {
        refundPercentage = 50; // 50% refund
      } else {
        refundPercentage = 0; // No refund
      }

      // Update booking status
      const updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: BookingStatus.CANCELLED,
          cancelledAt: new Date(),
          cancelledBy: userId,
          cancellationReason: reason
        }
      });

      // Release availability
      await tx.availability.deleteMany({
        where: {
          propertyId: booking.propertyId,
          date: {
            gte: booking.checkIn,
            lt: booking.checkOut
          }
        }
      });

      // Create notification for host
      await this.notificationService.create({
        userId: booking.property.host.userId,
        type: 'BOOKING_CANCELLED',
        title: 'Booking Cancelled',
        message: `A booking for your property has been cancelled. Confirmation: ${booking.confirmationCode}`,
        actionUrl: `/host/bookings/${booking.id}`
      });

      // Log cancellation
      await this.auditService.log({
        actorId: userId,
        actorRole: 'CLIENT',
        action: 'UPDATE',
        targetType: 'booking',
        targetId: booking.id,
        changes: { status: 'CANCELLED', reason },
        ipAddress: '',
        userAgent: ''
      });

      return {
        booking: updatedBooking,
        refundPercentage
      };
    });
  }

  /**
   * Confirm booking after successful payment
   */
  async confirmBooking(bookingId: string) {
    return await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: BookingStatus.CONFIRMED
        },
        include: {
          property: {
            include: {
              host: {
                include: {
                  user: true
                }
              }
            }
          },
          user: true
        }
      });

      // Update property booking count
      await tx.property.update({
        where: { id: booking.propertyId },
        data: {
          bookingCount: {
            increment: 1
          }
        }
      });

      // Update host stats
      await tx.host.update({
        where: { id: booking.hostId },
        data: {
          totalBookings: {
            increment: 1
          },
          totalRevenue: {
            increment: booking.hostEarnings
          }
        }
      });

      // Notify guest
      await this.notificationService.create({
        userId: booking.userId,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Confirmed',
        message: `Your booking is confirmed! Confirmation code: ${booking.confirmationCode}`,
        actionUrl: `/bookings/${booking.id}`
      });

      // Notify host
      await this.notificationService.create({
        userId: booking.property.host.userId,
        type: 'BOOKING_CONFIRMED',
        title: 'New Booking',
        message: `You have a new booking for ${booking.property.title}`,
        actionUrl: `/host/bookings/${booking.id}`
      });

      return booking;
    });
  }

  /**
   * Get user bookings with filters
   */
  async getUserBookings(
    userId: string,
    filters: {
      status?: BookingStatus;
      page?: number;
      limit?: number;
    }
  ) {
    const { status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(status && { status })
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          property: {
            include: {
              host: {
                include: {
                  user: true
                }
              }
            }
          },
          payments: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.booking.count({ where })
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get host bookings with filters
   */
  async getHostBookings(
    hostId: string,
    filters: {
      status?: BookingStatus;
      propertyId?: string;
      page?: number;
      limit?: number;
    }
  ) {
    const { status, propertyId, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      hostId,
      ...(status && { status }),
      ...(propertyId && { propertyId })
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          property: true,
          user: true,
          payments: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.booking.count({ where })
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Check-in guest
   */
  async checkIn(bookingId: string, hostId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.hostId !== hostId) {
      throw new Error('Unauthorized');
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new Error('Booking must be confirmed to check in');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (booking.checkIn > today) {
      throw new Error('Check-in date has not arrived yet');
    }

    return await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CHECKED_IN,
        checkedInAt: new Date()
      }
    });
  }

  /**
   * Check-out guest
   */
  async checkOut(bookingId: string, hostId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.hostId !== hostId) {
      throw new Error('Unauthorized');
    }

    if (booking.status !== BookingStatus.CHECKED_IN) {
      throw new Error('Guest must be checked in to check out');
    }

    return await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CHECKED_OUT,
        checkedOutAt: new Date()
      }
    });
  }
}
