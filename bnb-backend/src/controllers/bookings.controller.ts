import { Request, Response, NextFunction } from 'express';
import bookingsService, { CreateBookingInput } from '../services/bookings.service.js';
import logger from '../utils/logger.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

/**
 * Create a new booking
 * POST /api/v1/bookings
 */
export const createBooking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized: User not authenticated' });
      return;
    }

    const { room_id, check_in, check_out, total_amount, guests_count } = req.body;

    // Validate required fields
    if (!room_id || !check_in || !check_out || total_amount === undefined) {
      res.status(400).json({
        message: 'Missing required fields: room_id, check_in, check_out, total_amount',
      });
      return;
    }

    const bookingInput: CreateBookingInput = {
      user_id: req.user.id,
      room_id: Number(room_id),
      check_in,
      check_out,
      total_amount: Number(total_amount),
      guests_count: guests_count ? Number(guests_count) : undefined,
    };

    const booking = await bookingsService.createBooking(bookingInput);

    logger.info(`Booking created successfully: ${booking.id}`);
    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully',
    });
  } catch (err: any) {
    logger.error(`Create booking error: ${err.message}`);

    // Map service errors to HTTP status codes
    if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else if (err.message.includes('not available') || err.message.includes('overlaps')) {
      res.status(409).json({ message: err.message });
    } else if (err.message.includes('Invalid') || err.message.includes('cannot')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to create booking', error: err.message });
    }
  }
};

/**
 * Get a specific booking
 * GET /api/v1/bookings/:id
 */
export const getBooking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isFinite(bookingId)) {
      res.status(400).json({ message: 'Invalid booking ID' });
      return;
    }

    const booking = await bookingsService.getBooking(bookingId);

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (err: any) {
    logger.error(`Get booking error: ${err.message}`);
    if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to retrieve booking', error: err.message });
    }
  }
};

/**
 * Get user's bookings
 * GET /api/v1/bookings/user
 */
export const getUserBookings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized: User not authenticated' });
      return;
    }

    const status = req.query.status as string | undefined;
    const bookings = await bookingsService.getUserBookings(req.user.id, status);

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length,
    });
  } catch (err: any) {
    logger.error(`Get user bookings error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve bookings', error: err.message });
  }
};

/**
 * Get host's bookings (as a property owner)
 * GET /api/v1/bookings/host
 */
export const getHostBookings = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized: User not authenticated' });
      return;
    }

    const status = req.query.status as string | undefined;
    const bookings = await bookingsService.getHostBookings(req.user.id, status);

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length,
    });
  } catch (err: any) {
    logger.error(`Get host bookings error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve host bookings', error: err.message });
  }
};

/**
 * Update booking status
 * PATCH /api/v1/bookings/:id/status
 */
export const updateBookingStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized: User not authenticated' });
      return;
    }

    const bookingId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isFinite(bookingId)) {
      res.status(400).json({ message: 'Invalid booking ID' });
      return;
    }

    if (!status) {
      res.status(400).json({ message: 'Missing status field' });
      return;
    }

    const updatedBooking = await bookingsService.updateBookingStatus(bookingId, status, req.user.id);

    res.status(200).json({
      success: true,
      data: updatedBooking,
      message: 'Booking status updated successfully',
    });
  } catch (err: any) {
    logger.error(`Update booking status error: ${err.message}`);

    if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('Invalid') || err.message.includes('cannot')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to update booking status', error: err.message });
    }
  }
};

/**
 * Cancel a booking
 * DELETE /api/v1/bookings/:id
 */
export const cancelBooking = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized: User not authenticated' });
      return;
    }

    const bookingId = Number(req.params.id);

    if (!Number.isFinite(bookingId)) {
      res.status(400).json({ message: 'Invalid booking ID' });
      return;
    }

    const cancelledBooking = await bookingsService.cancelBooking(bookingId, req.user.id);

    res.status(200).json({
      success: true,
      data: cancelledBooking,
      message: 'Booking cancelled successfully',
    });
  } catch (err: any) {
    logger.error(`Cancel booking error: ${err.message}`);

    if (err.message.includes('not found')) {
      res.status(404).json({ message: err.message });
    } else if (err.message.includes('Unauthorized')) {
      res.status(403).json({ message: err.message });
    } else if (err.message.includes('Cannot')) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Failed to cancel booking', error: err.message });
    }
  }
};

/**
 * Check room availability for date range
 * GET /api/v1/bookings/check-availability
 */
export const checkAvailability = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { room_id, check_in, check_out } = req.query;

    if (!room_id || !check_in || !check_out) {
      res.status(400).json({
        message: 'Missing required query parameters: room_id, check_in, check_out',
      });
      return;
    }

    const isAvailable = await bookingsService.checkAvailability(
      Number(room_id),
      String(check_in),
      String(check_out)
    );

    res.status(200).json({
      success: true,
      available: isAvailable,
      room_id: Number(room_id),
      check_in,
      check_out,
    });
  } catch (err: any) {
    logger.error(`Check availability error: ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

/**
 * Get bookings for a specific date range (admin)
 * GET /api/v1/bookings/admin/date-range
 */
export const getBookingsByDateRange = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { start_date, end_date, room_id } = req.query;

    if (!start_date || !end_date) {
      res.status(400).json({
        message: 'Missing required query parameters: start_date, end_date',
      });
      return;
    }

    const bookings = await bookingsService.getBookingsByDateRange(
      String(start_date),
      String(end_date),
      room_id ? Number(room_id) : undefined
    );

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length,
    });
  } catch (err: any) {
    logger.error(`Get bookings by date range error: ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};
