/**
 * Enhanced Booking Service with Calendar Management
 * Handles complete booking lifecycle with availability checks, pricing, and calendar operations
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import { addDays, differenceInDays, isWithinInterval, parseISO, format } from 'date-fns';

export interface CreateBookingInput {
  propertyId: number;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  children?: number;
  infants?: number;
  pets?: number;
  message?: string;
  is_insured?: boolean;
  pricing_override?: {
    base_price?: number;
    cleaning_fee?: number;
    service_fee?: number;
  };
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'booking' | 'blocked' | 'maintenance' | 'reserved';
  status?: string;
  color?: string;
  details?: any;
}

export interface AvailabilityCheck {
  available: boolean;
  available_nights: number;
  total_price: number;
  price_breakdown: {
    nightly: number;
    cleaning: number;
    service: number;
    taxes: number;
    insurance: number;
    total: number;
  };
  blocked_dates: Array<{
    start_date: Date;
    end_date: Date;
    reason: string;
  }>;
  booking_conflicts?: Array<{
    check_in: Date;
    check_out: Date;
    status: BookingStatus;
  }>;
}

class EnhancedBookingService {
  /**
   * Check availability for a property within a date range
   */
  async checkAvailability(propertyId: number, startDate: Date, endDate: Date): Promise<AvailabilityCheck> {
    try {
      // Get property details
      const property = await prisma.room.findUnique({
        where: { id: propertyId },
        include: {
          Booking: {
            where: {
              status: { in: [BookingStatus.pending, BookingStatus.confirmed, BookingStatus.checked_in] }
            }
          },
          BlockedDate: true
        }
      });

      if (!property) {
        throw new Error('Property not found');
      }

      if (!property.is_active || !property.is_published) {
        throw new Error('Property is not available for booking');
      }

      // Check for booking conflicts
      const bookingConflicts = property.Booking.filter(booking => 
        this.datesOverlap(startDate, endDate, booking.check_in, booking.check_out)
      );

      // Check for blocked dates
      const blockedDates = property.BlockedDate.filter(blocked =>
        this.datesOverlap(startDate, endDate, blocked.start_date, blocked.end_date)
      );

      const available = bookingConflicts.length === 0 && blockedDates.length === 0;
      const nights = differenceInDays(endDate, startDate);

      // Calculate pricing
      const priceBreakdown = this.calculatePricing(property, nights, startDate, endDate);

      return {
        available,
        available_nights: available ? nights : 0,
        total_price: available ? priceBreakdown.total : 0,
        price_breakdown: priceBreakdown,
        blocked_dates: blockedDates.map(b => ({
          start_date: b.start_date,
          end_date: b.end_date,
          reason: b.notes || 'Blocked by host'
        })),
        booking_conflicts: bookingConflicts.map(b => ({
          check_in: b.check_in,
          check_out: b.check_out,
          status: b.status
        }))
      };
    } catch (error) {
      logger.error('Availability check failed', { propertyId, error });
      throw error;
    }
  }

  /**
   * Create a new booking with comprehensive validation
   */
  async createBooking(userId: number, input: CreateBookingInput) {
    return await prisma.$transaction(async (tx) => {
      // 1. Verify property exists and is available
      const property = await tx.room.findUnique({
        where: { id: input.propertyId },
        include: {
          users: { select: { id: true, name: true, email: true } },
          Booking: {
            where: {
              status: { in: [BookingStatus.pending, BookingStatus.confirmed, BookingStatus.checked_in] }
            }
          },
          BlockedDate: true
        }
      });

      if (!property) {
        throw new Error('Property not found');
      }

      if (property.owner_id === userId) {
        throw new Error('Cannot book your own property');
      }

      if (!property.is_active || !property.is_published) {
        throw new Error('Property is not available for booking');
      }

      // 2. Validate dates
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (input.checkIn < today) {
        throw new Error('Check-in date cannot be in the past');
      }

      if (input.checkIn >= input.checkOut) {
        throw new Error('Check-out must be after check-in');
      }

      const nights = differenceInDays(input.checkOut, input.checkIn);
      if (nights < 1) {
        throw new Error('Minimum stay is 1 night');
      }

      if (property.capacity && input.guests > property.capacity) {
        throw new Error('Number of guests exceeds property capacity');
      }

      // 4. Check availability conflicts
      const bookingConflicts = property.Booking.filter(booking => 
        this.datesOverlap(input.checkIn, input.checkOut, booking.check_in, booking.check_out)
      );

      if (bookingConflicts.length > 0) {
        throw new Error('Property is not available for the selected dates');
      }

      const blockedDates = property.BlockedDate.filter(blocked =>
        this.datesOverlap(input.checkIn, input.checkOut, blocked.start_date, blocked.end_date)
      );

      if (blockedDates.length > 0) {
        throw new Error('Property is blocked for the selected dates');
      }

      // 5. Calculate pricing
      const priceBreakdown = this.calculatePricing(property, nights, input.checkIn, input.checkOut, input.pricing_override);

      // 6. Create booking
      const booking = await tx.booking.create({
        data: {
          user_id: userId,
          room_id: input.propertyId,
          check_in: input.checkIn,
          check_out: input.checkOut,
          total_amount: priceBreakdown.total,
          currency: property.currency,
          status: BookingStatus.pending,
          is_insured: input.is_insured || false,
          loyalty_points_earned: Math.floor(priceBreakdown.total * 0.01),
          guest_feedback_tags: []
        },
        include: {
          Room: {
            include: {
              users: {
                select: { id: true, name: true, email: true }
              }
            }
          },
          users: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      // 7. Create payment record
      await tx.payment.create({
        data: {
          booking_id: booking.id,
          amount: priceBreakdown.total,
          currency: property.currency,
          status: PaymentStatus.pending,
          provider: 'online'
        }
      });

      // 8. Create notification for host
      await tx.notification.create({
        data: {
          user_id: property.owner_id,
          type: 'new_booking_request',
          title: 'New Booking Request',
          message: `You have a new booking request from ${booking.users.name} for ${format(input.checkIn, 'MMM d')} - ${format(input.checkOut, 'MMM d')}`,
          redirect_url: `/bookings/${booking.id}`
        }
      });

      logger.info('Booking created successfully', { 
        bookingId: booking.id, 
        userId, 
        propertyId: input.propertyId,
        totalAmount: priceBreakdown.total 
      });

      return booking;
    });
  }

  /**
   * Get calendar events for a property
   */
  async getPropertyCalendar(propertyId: number, startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    try {
      const property = await prisma.room.findUnique({
        where: { id: propertyId },
        include: {
          Booking: {
            include: {
              users: { select: { name: true } }
            }
          },
          BlockedDate: true
        }
      });

      if (!property) {
        throw new Error('Property not found');
      }

      const events: CalendarEvent[] = [];

      // Add booking events
      property.Booking.forEach(booking => {
        if (this.datesOverlap(startDate, endDate, booking.check_in, booking.check_out)) {
          events.push({
            id: `booking-${booking.id}`,
            title: `Booking - ${booking.users.name}`,
            start: booking.check_in,
            end: booking.check_out,
            type: 'booking',
            status: booking.status,
            color: this.getBookingColor(booking.status),
            details: {
              booking_id: booking.id,
              total_amount: booking.total_amount
            }
          });
        }
      });

      // Add blocked date events
      property.BlockedDate.forEach(blocked => {
        if (this.datesOverlap(startDate, endDate, blocked.start_date, blocked.end_date)) {
          events.push({
            id: `blocked-${blocked.id}`,
            title: blocked.notes || 'Blocked',
            start: blocked.start_date,
            end: blocked.end_date,
            type: 'blocked',
            color: '#ff6b6b',
            details: {
              blocked_date_id: blocked.id,
              notes: blocked.notes
            }
          });
        }
      });

      return events.sort((a, b) => a.start.getTime() - b.start.getTime());
    } catch (error) {
      logger.error('Failed to get property calendar', { propertyId, error });
      throw error;
    }
  }

  /**
   * Block dates for a property
   */
  async blockDates(propertyId: number, hostId: number, startDate: Date, endDate: Date, notes?: string) {
    try {
      // Verify ownership
      const property = await prisma.room.findUnique({
        where: { id: propertyId }
      });

      if (!property || property.owner_id !== hostId) {
        throw new Error('Unauthorized: You can only block dates for your own properties');
      }

      // Check for existing bookings in the range
      const existingBookings = await prisma.booking.count({
        where: {
          room_id: propertyId,
          status: { in: [BookingStatus.confirmed, BookingStatus.checked_in] },
          check_in: { lt: endDate },
          check_out: { gt: startDate }
        }
      });

      if (existingBookings > 0) {
        throw new Error('Cannot block dates with existing confirmed bookings');
      }

      // Create blocked date entry
      const blockedDate = await prisma.blockedDate.create({
        data: {
          room_id: propertyId,
          start_date: startDate,
          end_date: endDate,
          notes: notes || 'Blocked by host'
        }
      });

      logger.info('Dates blocked successfully', { 
        propertyId, 
        hostId, 
        startDate, 
        endDate,
        blockedDateId: blockedDate.id 
      });

      return blockedDate;
    } catch (error) {
      logger.error('Failed to block dates', { propertyId, hostId, error });
      throw error;
    }
  }

  /**
   * Unblock dates
   */
  async unblockDates(blockedDateId: number, hostId: number) {
    try {
      const blockedDate = await prisma.blockedDate.findUnique({
        where: { id: blockedDateId },
        include: {
          Room: { select: { owner_id: true } }
        }
      });

      if (!blockedDate) {
        throw new Error('Blocked date entry not found');
      }

      if (blockedDate.Room.owner_id !== hostId) {
        throw new Error('Unauthorized: You can only unblock dates for your own properties');
      }

      await prisma.blockedDate.delete({
        where: { id: blockedDateId }
      });

      logger.info('Dates unblocked successfully', { blockedDateId, hostId });

      return { success: true, message: 'Dates unblocked successfully' };
    } catch (error) {
      logger.error('Failed to unblock dates', { blockedDateId, hostId, error });
      throw error;
    }
  }

  /**
   * Cancel a booking
   */
  async cancelBooking(bookingId: number, userId: number, reason?: string) {
    return await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          Room: { include: { users: { select: { id: true, name: true, email: true } } } },
          Payment: true
        }
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Verify ownership (guest or host)
      const isGuest = booking.user_id === userId;
      const isHost = booking.Room?.owner_id === userId;

      if (!isGuest && !isHost) {
        throw new Error('Unauthorized: You can only cancel your own bookings or bookings for your properties');
      }

      // Check if booking can be cancelled
      if (booking.status === BookingStatus.cancelled) {
        throw new Error('Booking is already cancelled');
      }

      if (booking.status === BookingStatus.checked_in) {
        throw new Error('Cannot cancel a booking that is already checked in');
      }

      if (booking.status === BookingStatus.checked_out) {
        throw new Error('Cannot cancel a completed booking');
      }

      // Calculate refund based on cancellation policy
      const refundAmount = this.calculateRefund(booking);

      // Update booking status
      const updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: BookingStatus.cancelled
        }
      });

      // Update payment status
      if (booking.Payment) {
        await tx.payment.update({
          where: { id: booking.Payment.id },
          data: {
            status: refundAmount > 0 ? PaymentStatus.refunded : PaymentStatus.failed
          }
        });
      }

      // Create notifications
      const cancelledBy = isGuest ? booking.user_id : booking.Room?.owner_id;
      const notifyUser = isGuest ? booking.Room?.owner_id : booking.user_id;

      if (notifyUser) {
        await tx.notification.create({
          data: {
            user_id: notifyUser,
            type: 'booking_cancelled',
            title: 'Booking Cancelled',
            message: `Booking has been cancelled by ${isGuest ? 'the guest' : 'the host'}`,
            redirect_url: `/bookings/${booking.id}`
          }
        });
      }

      logger.info('Booking cancelled successfully', { 
        bookingId, 
        userId, 
        reason,
        refundAmount 
      });

      return updatedBooking;
    });
  }

  // Private helper methods

  private datesOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
    return start1 < end2 && end1 > start2;
  }

  private calculatePricing(property: any, nights: number, checkIn: Date, checkOut: Date, override?: any) {
    const basePrice = override?.base_price || property.price_per_night;
    const cleaningFee = override?.cleaning_fee !== undefined ? override.cleaning_fee : property.cleaning_fee || 0;
    
    // Calculate nightly total
    let nightlyTotal = basePrice * nights;
    
    // Weekend pricing (if applicable)
    for (let date = new Date(checkIn); date < checkOut; date = addDays(date, 1)) {
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 5 || dayOfWeek === 6) { // Friday or Saturday
        const weekendSurcharge = basePrice * 0.2; // 20% weekend surcharge
        nightlyTotal += weekendSurcharge;
      }
    }

    const serviceFee = override?.service_fee !== undefined ? override.service_service_fee : Math.max(25, nightlyTotal * 0.1);
    const taxes = nightlyTotal * 0.1; // 10% tax
    const insurance = override?.insurance || (property.is_insured ? 15 : 0);
    
    const total = nightlyTotal + cleaningFee + serviceFee + taxes + insurance;

    return {
      nightly: nightlyTotal,
      cleaning: cleaningFee,
      service: serviceFee,
      taxes,
      insurance,
      total
    };
  }

  private getBookingColor(status: BookingStatus): string {
    const colors = {
      [BookingStatus.pending]: '#ffa500',
      [BookingStatus.confirmed]: '#28a745',
      [BookingStatus.checked_in]: '#007bff',
      [BookingStatus.checked_out]: '#6c757d',
      [BookingStatus.cancelled]: '#dc3545'
    };
    return colors[status] || '#6c757d';
  }

  private calculateRefund(booking: any): number {
    const now = new Date();
    const checkIn = new Date(booking.check_in);
    const daysUntilCheckIn = differenceInDays(checkIn, now);
    
    // Refund policy based on days until check-in
    if (daysUntilCheckIn >= 30) {
      return booking.total_amount * 0.9; // 90% refund
    } else if (daysUntilCheckIn >= 14) {
      return booking.total_amount * 0.5; // 50% refund
    } else if (daysUntilCheckIn >= 7) {
      return booking.total_amount * 0.25; // 25% refund
    } else {
      return 0; // No refund
    }
  }
}

const enhancedBookingService = new EnhancedBookingService();
export default enhancedBookingService;
