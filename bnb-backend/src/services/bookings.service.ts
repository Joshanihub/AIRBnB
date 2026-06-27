import supabaseAdmin from '../config/supabase.js';
import logger from '../utils/logger.js';

export interface CreateBookingInput {
  user_id: string;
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
    excludeBookingId?: number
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
      let query = supabaseAdmin
        .from('bookings')
        .select('id, check_in, check_out, status')
        .eq('room_id', roomId)
        .in('status', ['pending', 'confirmed', 'checked_in']);

      if (excludeBookingId) {
        query = query.neq('id', excludeBookingId);
      }

      const { data: conflictingBookings, error } = await query;

      if (error) {
        logger.error(`Error checking availability: ${error.message}`);
        throw error;
      }

      // Check for date overlaps
      for (const booking of conflictingBookings || []) {
        const existingCheckIn = new Date(booking.check_in);
        const existingCheckOut = new Date(booking.check_out);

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
  async validateBookingPrerequisites(roomId: string, userId: string): Promise<void> {
    try {
      // Check if room exists and is published
      const { data: room, error: roomError } = await supabaseAdmin
        .from('rooms')
        .select('id, is_published, is_active, owner_id')
        .eq('id', roomId)
        .single();

      if (roomError || !room) {
        throw new Error(`Room ${roomId} not found`);
      }

      if (!room.is_published || !room.is_active) {
        throw new Error('Room is not available for booking');
      }

      // Cannot book own room
      if (room.owner_id === userId) {
        throw new Error('You cannot book your own listing');
      }

      // Check if user exists
      const { data: user, error: userError } = await supabaseAdmin
        .from('users')
        .select('id, is_active, role')
        .eq('id', userId)
        .single();

      if (userError || !user) {
        throw new Error(`User ${userId} not found`);
      }

      if (!user.is_active) {
        throw new Error('User account is inactive');
      }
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
  async createBooking(input: CreateBookingInput): Promise<any> {
    try {
      // Validate input
      this.validateBookingInput(input);

      // Validate prerequisites
      await this.validateBookingPrerequisites(input.room_id, input.user_id);

      // Check availability
      const isAvailable = await this.checkAvailability(input.room_id, input.check_in, input.check_out);

      if (!isAvailable) {
        throw new Error('Room is not available for the selected dates');
      }

      // Create booking
      const { data: booking, error } = await supabaseAdmin
        .from('bookings')
        .insert({
          user_id: input.user_id,
          room_id: input.room_id,
          check_in: input.check_in,
          check_out: input.check_out,
          status: 'pending',
          total_amount: input.total_amount,
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      logger.info(`Booking created: ID=${booking.id}, User=${input.user_id}, Room=${input.room_id}`);
      return booking;
    } catch (err) {
      logger.error(`Booking creation failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get booking by ID
   */
  async getBooking(bookingId: string): Promise<any> {
    try {
      const { data: booking, error } = await supabaseAdmin
        .from('bookings')
        .select(`
          *,
          users(id, name, email, phone, profile_picture_url),
          rooms(id, name, description, price_per_night, capacity, address, images:room_images(*))
        `)
        .eq('id', bookingId)
        .single();

      if (error || !booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      return booking;
    } catch (err) {
      logger.error(`Get booking failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings for a user
   */
  async getUserBookings(userId: string, status?: string): Promise<any[]> {
    try {
      let query = supabaseAdmin
        .from('bookings')
        .select(`
          *,
          rooms(id, name, price_per_night, capacity, address, images:room_images(*)),
          payments(id, status, paid_at)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data: bookings, error } = await query;

      if (error) {
        throw error;
      }

      return bookings || [];
    } catch (err) {
      logger.error(`Get user bookings failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings for a host (as room owner)
   */
  async getHostBookings(hostId: string, status?: string): Promise<any[]> {
    try {
      let query = supabaseAdmin
        .from('bookings')
        .select(`
          *,
          rooms!inner(id, owner_id),
          users(id, name, email, phone, profile_picture_url),
          payments(id, status, paid_at)
        `)
        .eq('rooms.owner_id', hostId)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data: bookings, error } = await query;

      if (error) {
        throw error;
      }

      return bookings || [];
    } catch (err) {
      logger.error(`Get host bookings failed: ${err}`);
      throw err;
    }
  }

  /**
   * Update booking status
   */
  async updateBookingStatus(bookingId: string, status: string, userId?: string): Promise<any> {
    try {
      const validStatuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];

      if (!validStatuses.includes(status)) {
        throw new Error(`Invalid status: ${status}`);
      }

      // Get current booking to validate ownership if needed
      const { data: booking, error: getError } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, room_id, status')
        .eq('id', bookingId)
        .single();

      if (getError || !booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      // If userId provided, verify they own this booking or the room
      if (userId) {
        const isOwner = booking.user_id === userId;
        const { data: room } = await supabaseAdmin
          .from('rooms')
          .select('owner_id')
          .eq('id', booking.room_id)
          .single();

        const isRoomOwner = room?.owner_id === userId;

        if (!isOwner && !isRoomOwner) {
          throw new Error('Unauthorized to update this booking');
        }
      }

      // Cannot cancel a completed booking
      if (booking.status === 'checked_out' && status === 'cancelled') {
        throw new Error('Cannot cancel a completed booking');
      }

      const { data: updatedBooking, error } = await supabaseAdmin
        .from('bookings')
        .update({ status })
        .eq('id', bookingId)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      logger.info(`Booking status updated: ID=${bookingId}, Status=${status}`);
      return updatedBooking;
    } catch (err) {
      logger.error(`Update booking status failed: ${err}`);
      throw err;
    }
  }

  /**
   * Cancel booking (refund logic handled separately)
   */
  async cancelBooking(bookingId: string, userId?: string): Promise<any> {
    try {
      // Get current booking
      const { data: booking } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, status')
        .eq('id', bookingId)
        .single();

      if (!booking) {
        throw new Error(`Booking ${bookingId} not found`);
      }

      // Verify ownership
      if (userId && booking.user_id !== userId) {
        throw new Error('Unauthorized to cancel this booking');
      }

      // Cannot cancel if already checked out or already cancelled
      if (['checked_out', 'cancelled'].includes(booking.status)) {
        throw new Error(`Cannot cancel booking with status: ${booking.status}`);
      }

      return this.updateBookingStatus(bookingId, 'cancelled', userId);
    } catch (err) {
      logger.error(`Cancel booking failed: ${err}`);
      throw err;
    }
  }

  /**
   * Get bookings by date range (for admin/reporting)
   */
  async getBookingsByDateRange(startDate: string, endDate: string, roomId?: number): Promise<any[]> {
    try {
      let query = supabaseAdmin
        .from('bookings')
        .select('*')
        .gte('created_at', startDate)
        .lte('created_at', endDate)
        .order('created_at', { ascending: false });

      if (roomId) {
        query = query.eq('room_id', roomId);
      }

      const { data: bookings, error } = await query;

      if (error) {
        throw error;
      }

      return bookings || [];
    } catch (err) {
      logger.error(`Get bookings by date range failed: ${err}`);
      throw err;
    }
  }
}

export default new BookingsService();
