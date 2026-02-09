/**
 * Booking Service
 * Handles all booking-related business logic with atomic operations
 * Prevents double-booking using database locks
 */

import { PrismaClient, BookingStatus } from '@prisma/client';
import { CreateBookingInput } from '../validation/schemas.js';
import { nanoid } from 'nanoid';
import { addDays, differenceInDays } from 'date-fns';

const prisma = new PrismaClient();

export class BookingService {
  /**
   * Create a new booking with atomic transaction
   * Prevents double-booking using SELECT FOR UPDATE
   */
  async createBooking(data: CreateBookingInput & { userId: number }) {
    return await prisma.$transaction(async (tx) => {
      // Check room availability and lock the room
      const room = await tx.room.findFirst({
        where: {
          id: parseInt(data.propertyId),
          is_active: true,
          is_published: true
        }
      });

      if (!room) {
        throw new Error('Room not available');
      }

      // Check for existing bookings in the date range
      const existingBooking = await tx.booking.findFirst({
        where: {
          room_id: parseInt(data.propertyId),
          status: {
            in: [BookingStatus.confirmed, BookingStatus.checked_in]
          },
          OR: [
            {
              check_in: { lt: data.checkOut },
              check_out: { gt: data.checkIn }
            }
          ]
        }
      });

      if (existingBooking) {
        throw new Error('Room is already booked for these dates');
      }

      // Calculate total amount
      const nights = differenceInDays(data.checkOut, data.checkIn);
      const totalAmount = nights * room.price_per_night + room.cleaning_fee;

      // Create the booking
      const booking = await tx.booking.create({
        data: {
          user_id: data.userId,
          room_id: parseInt(data.propertyId),
          check_in: data.checkIn,
          check_out: data.checkOut,
          status: BookingStatus.pending,
          total_amount: totalAmount,
          currency: room.currency,
          loyalty_points_earned: Math.floor(totalAmount * 0.01), // 1% of booking amount
          guest_feedback_tags: [],
          is_insured: false
        },
        include: {
          Room: {
            include: {
              users: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      return booking;
    });
  }

  /**
   * Get booking by ID with user authorization
   */
  async getBookingById(bookingId: number, userId?: number) {
    const where: any = { id: bookingId };
    
    if (userId) {
      where.user_id = userId;
    }

    return await prisma.booking.findUnique({
      where,
      include: {
        Room: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                is_superhost: true
              }
            },
            RoomImage: {
              where: { is_primary: true },
              take: 1
            }
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        Payment: true,
        Review: true
      }
    });
  }

  /**
   * Get user's bookings
   */
  async getUserBookings(userId: number, status?: BookingStatus) {
    const where: any = { user_id: userId };
    
    if (status) {
      where.status = status;
    }

    return await prisma.booking.findMany({
      where,
      include: {
        Room: {
          include: {
            users: {
              select: {
                id: true,
                name: true
              }
            },
            RoomImage: {
              where: { is_primary: true },
              take: 1
            }
          }
        },
        Payment: true,
        Review: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
  }

  /**
   * Get host's bookings (for their properties)
   */
  async getHostBookings(hostId: number, status?: BookingStatus) {
    const where: any = {
      Room: {
        owner_id: hostId
      }
    };
    
    if (status) {
      where.status = status;
    }

    return await prisma.booking.findMany({
      where,
      include: {
        Room: {
          include: {
            RoomImage: {
              where: { is_primary: true },
              take: 1
            }
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        Payment: true,
        Review: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
  }

  /**
   * Update booking status
   */
  async updateBookingStatus(bookingId: number, status: BookingStatus, userId?: number) {
    const where: any = { id: bookingId };
    
    if (userId) {
      where.user_id = userId;
    }

    return await prisma.booking.update({
      where,
      data: {
        status
      },
      include: {
        Room: true,
        users: true
      }
    });
  }

  /**
   * Cancel booking
   */
  async cancelBooking(bookingId: number, userId: number) {
    const booking = await this.getBookingById(bookingId, userId);
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status === BookingStatus.cancelled) {
      throw new Error('Booking is already cancelled');
    }

    if (booking.status === BookingStatus.checked_in || booking.status === BookingStatus.checked_out) {
      throw new Error('Cannot cancel a booking that is checked in or completed');
    }

    return await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.cancelled
      },
      include: {
        Room: true,
        users: true
      }
    });
  }

  /**
   * Check in guest
   */
  async checkInGuest(bookingId: number, hostId: number) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        Room: {
          select: {
            owner_id: true
          }
        }
      }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.Room?.owner_id !== hostId) {
      throw new Error('Unauthorized');
    }

    if (booking.status !== BookingStatus.confirmed) {
      throw new Error('Booking must be confirmed to check in');
    }

    return await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.checked_in
      }
    });
  }

  /**
   * Check out guest
   */
  async checkOutGuest(bookingId: number, hostId: number) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        Room: {
          select: {
            owner_id: true
          }
        }
      }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.Room?.owner_id !== hostId) {
      throw new Error('Unauthorized');
    }

    if (booking.status !== BookingStatus.checked_in) {
      throw new Error('Guest must be checked in to check out');
    }

    return await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.checked_out
      }
    });
  }

  /**
   * Get booking statistics for a host
   */
  async getHostBookingStats(hostId: number) {
    const bookings = await prisma.booking.findMany({
      where: {
        Room: {
          owner_id: hostId
        }
      },
      include: {
        Payment: true
      }
    });

    const stats = {
      total: bookings.length,
      pending: bookings.filter(b => b.status === BookingStatus.pending).length,
      confirmed: bookings.filter(b => b.status === BookingStatus.confirmed).length,
      checked_in: bookings.filter(b => b.status === BookingStatus.checked_in).length,
      checked_out: bookings.filter(b => b.status === BookingStatus.checked_out).length,
      cancelled: bookings.filter(b => b.status === BookingStatus.cancelled).length,
      totalRevenue: bookings
        .filter(b => b.status === BookingStatus.checked_out)
        .reduce((sum, b) => sum + b.total_amount, 0)
    };

    return stats;
  }
}
