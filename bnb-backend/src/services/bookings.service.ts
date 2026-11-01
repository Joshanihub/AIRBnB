import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';
import notificationsService from './notifications.service.js';

export interface CreateBookingInput {
  user_id: string; // guest_id
  room_id: string;
  check_in: string; // ISO date string
  check_out: string; // ISO date string
  total_amount: number;
  currency?: string;
  is_insured?: boolean;
  guests_count?: number;
}

export interface UpdateBookingInput {
  status?: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
}

class BookingsService {
  /**
   * Calculate number of nights between two dates
   */
  private calculateNights(checkIn: Date, checkOut: Date): number {
    const time = checkOut.getTime() - checkIn.getTime();
    const nights = Math.ceil(time / (1000 * 60 * 60 * 24));
    return Math.max(nights, 1);
  }

  /**
   * Check if room is available for the given dates
   */
  async checkAvailability(
    roomId: string,
    checkIn: string,
    checkOut: string,
    excludeBookingId?: string
  ): Promise<boolean> {
    try {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      // Validate dates
      if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
        throw new Error('Invalid date format');
      }

      if (checkOutDate.getTime() <= checkInDate.getTime()) {
        throw new Error('Check-out date must be after check-in date');
      }

      // Query for overlapping bookings
      const whereClause: any = {
        roomId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      };

      if (excludeBookingId) {
        whereClause.id = { not: excludeBookingId };
      }

      const conflictingBookings = await prisma.booking.findMany({
        where: whereClause,
        select: {
          id: true,
          checkIn: true,
          checkOut: true,
          status: true,
        },
      });

      // Check for date overlaps
      for (const booking of conflictingBookings || []) {
        const existingCheckIn = new Date(booking.checkIn);
        const existingCheckOut = new Date(booking.checkOut);

        // If new booking overlaps with existing booking
        if (checkInDate < existingCheckOut && checkOutDate > existingCheckIn) {
          return false;
        }
      }

      return true;
    } catch (err) {
      logger.error(`Availability check failed: ${err}`);
      throw err;
    }
  }

  /**
   * Validate room and user existence
   */
  async validateBookingPrerequisites(roomId: string, userId: string): Promise<Record<string, unknown>> {
    try {
      // Check if room exists and is published
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        select: {
          id: true,
          status: true,
          hostId: true,
          pricePerNight: true,
        },
      });

      if (!room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (room.status !== 'PUBLISHED') {
        throw new Error('Room is not available for booking');
      }

      // Cannot book own room
      if (room.hostId === userId) {
        throw new Error('You cannot book your own listing');
      }

      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true },
      });

      if (!user) {
        throw new Error(`User ${userId} not found`);
      }

      return room as Record<string, unknown>;
    } catch (err) {
      logger.error(`Booking prerequisites validation failed: ${err}`);
      throw err;
    }
  }

  /**
   * Validate booking input data
   */
  validateBookingInput(input: CreateBookingInput): void {
    const checkIn = new Date(input.check_in);
    const checkOut = new Date(input.check_out);

    // Validate dates
    if (isNaN(checkIn.getTime())) {
      throw new Error('Invalid check-in date');
    }

    if (isNaN(checkOut.getTime())) {
      throw new Error('Invalid check-out date');
    }

    // Check-out must be after check-in
    if (checkOut.getTime() <= checkIn.getTime()) {
      throw new Error('Check-out date must be after check-in date');
    }

    // Check-in cannot be in the past
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (checkIn < now) {
      throw new Error('Check-in date cannot be in the past');
    }

    // Reasonable maximum booking length (90 days)
    const maxNights = 90;
    const nights = this.calculateNights(checkIn, checkOut);
    if (nights > maxNights) {
      throw new Error(`Bookings cannot exceed ${maxNights} nights`);
    }

    // Validate amount
    if (input.total_amount < 0) {
      throw new Error('Total amount must be positive');
    }

    // Validate guest count if provided
    if (input.guests_count !== undefined && input.guests_count < 1) {
      throw new Error('At least 1 guest is required');
    }
  }

  /**
   * Create a new booking with full validation
   */
  async createBooking(input: CreateBookingInput): Promise<Record<string, unknown>> {
    try {
      // Validate input
      this.validateBookingInput(input);

      // Validate prerequisites
      const room = await this.validateBookingPrerequisites(input.room_id, input.user_id);

      const checkInDate = new Date(input.check_in);
      const checkOutDate = new Date(input.check_out);
      const nights = this.calculateNights(checkInDate, checkOutDate);
      const basePrice = Number(room.pricePerNight) * nights;
      const serverTotalPrice = basePrice;

      // Check availability
      const isAvailable = await this.checkAvailability(input.room_id, input.check_in, input.check_out);

      if (!isAvailable) {
        throw new Error('Room is not available for the selected dates');
      }

      // Create booking
      const booking = await prisma.booking.create({
        data: {
          guestId: input.user_id,
          roomId: input.room_id,
          hostId: room.hostId as string,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          status: 'PENDING',
          totalPrice: serverTotalPrice,
          guests: input.guests_count || 1,
          currency: input.currency || 'KES',
        },
      });

      logger.info(`Booking created: ID=${booking.id}, User=${input.user_id}, Room=${input.room_id}`);

      // Fire-and-forget: notify the host about the new booking
      const hostId = room.hostId as string;
      if (hostId) {
        notificationsService.createNotification({
          user_id: hostId,
          type: 'booking',
          title: 'New Booking Request',
          message: `A guest has requested to book your property from ${input.check_in} to ${input.check_out}.`,
          data: { booking_id: booking.id, room_id: input.room_id },
        }).catch((notifyErr: unknown) =>
          logger.warn(`Failed to send booking notification to host ${hostId}: ${notifyErr}`)
        );
      }

      return booking as unknown as Record<string, unknown>;
    } catch (err) {
      logger.error(`Booking creation failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get booking by ID
   */
  async getBooking(bookingId: string): Promise<Record<string, unknown>> {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          guest: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
          room: {
            select: {
              id: true,
              title: true,
              description: true,
              pricePerNight: true,
              maxGuests: true,
              location: true,
              images: true,
            },
          },
        },
      });

      if (!booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      return booking as unknown as Record<string, unknown>;
    } catch (err) {
      logger.error(`Get booking failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings for a user
   */
  async getUserBookings(userId: string, status?: string): Promise<Record<string, unknown>[]> {
    try {
      const whereClause: any = {
        guestId: userId,
      };

      if (status) {
        whereClause.status = status.toUpperCase() as any;
      }

      const bookings = await prisma.booking.findMany({
        where: whereClause,
        include: {
          room: {
            select: {
              id: true,
              title: true,
              pricePerNight: true,
              maxGuests: true,
              location: true,
              images: true,
            },
          },
          payments: {
            select: {
              id: true,
              status: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return bookings as unknown as Record<string, unknown>[];
    } catch (err) {
      logger.error(`Get user bookings failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings for a host (as room owner)
   */
  async getHostBookings(hostId: string, status?: string): Promise<Record<string, unknown>[]> {
    try {
      const whereClause: any = {
        room: {
          hostId,
        },
      };

      if (status) {
        whereClause.status = status.toUpperCase() as any;
      }

      const bookings = await prisma.booking.findMany({
        where: whereClause,
        include: {
          room: {
            select: {
              id: true,
              hostId: true,
            },
          },
          guest: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
            },
          },
          payments: {
            select: {
              id: true,
              status: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return bookings as unknown as Record<string, unknown>[];
    } catch (err) {
      logger.error(`Get host bookings failed: ${err}`);
      throw err;
    }
  }

  /**
   * Update booking status
   */
  async updateBookingStatus(bookingId: string, status: string, userId?: string): Promise<Record<string, unknown>> {
    try {
      const validStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'];
      const dbStatus = status.toUpperCase();

      if (!validStatuses.includes(dbStatus)) {
        throw new Error(`Invalid status: ${status}`);
      }

      // Get current booking to validate ownership if needed
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: {
          id: true,
          guestId: true,
          roomId: true,
          status: true,
          room: {
            select: { hostId: true },
          },
        },
      });

      if (!booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      // If userId provided, verify they own this booking or the room
      if (userId) {
        const isOwner = booking.guestId === userId;
        const isRoomOwner = booking.room.hostId === userId;

        if (!isOwner && !isRoomOwner) {
          throw new Error('Unauthorized to update this booking');
        }
      }

      // Cannot cancel a completed booking
      if (booking.status === 'COMPLETED' && dbStatus === 'CANCELLED') {
        throw new Error('Cannot cancel a completed booking');
      }

      // State machine logic
      const currentStatus = booking.status;
      const invalidTransition = () => new Error(`Cannot transition booking from ${currentStatus} to ${dbStatus}`);

      if (currentStatus === 'PENDING') {
        if (!['CONFIRMED', 'CANCELLED'].includes(dbStatus)) throw invalidTransition();
      } else if (currentStatus === 'CONFIRMED') {
        if (!['CANCELLED'].includes(dbStatus)) throw invalidTransition();
      } else if (currentStatus === 'COMPLETED' || currentStatus === 'CANCELLED') {
        throw new Error(`Booking is in terminal state: ${currentStatus}`);
      }

      const updatedBooking = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: dbStatus as any },
      });

      logger.info(`Booking status updated: ID=${bookingId}, Status=${dbStatus}`);
      return updatedBooking as unknown as Record<string, unknown>;
    } catch (err) {
      logger.error(`Update booking status failed: ${err}`);
      throw err;
    }
  }

  /**
   * Cancel booking (refund logic handled separately)
   */
  async cancelBooking(bookingId: string, userId?: string): Promise<Record<string, unknown>> {
    try {
      // Get current booking
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: {
          id: true,
          guestId: true,
          status: true,
        },
      });

      if (!booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      // Verify ownership
      if (userId && booking.guestId !== userId) {
        throw new Error('Unauthorized to cancel this booking');
      }

      // Cannot cancel if already completed or already cancelled
      if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
        throw new Error(`Cannot cancel booking with status: ${booking.status}`);
      }

      return this.updateBookingStatus(bookingId, 'CANCELLED', userId);
    } catch (err) {
      logger.error(`Cancel booking failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings by date range (for admin/reporting)
   */
  async getBookingsByDateRange(startDate: string, endDate: string, roomId?: string): Promise<Record<string, unknown>[]> {
    try {
      const whereClause: any = {
        createdAt: {
          gte: new Date(startDate),
          lte: new Date(endDate),
        },
      };

      if (roomId) {
        whereClause.roomId = roomId;
      }

      const bookings = await prisma.booking.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
      });

      return bookings as unknown as Record<string, unknown>[];
    } catch (err) {
      logger.error(`Get bookings by date range failed: ${err}`);
      throw err;
    }
  }
}

export default new BookingsService();
