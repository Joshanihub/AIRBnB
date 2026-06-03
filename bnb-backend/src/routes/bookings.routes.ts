import express, { Router } from 'express';
import {
  createBooking,
  getBooking,
  getUserBookings,
  getHostBookings,
  updateBookingStatus,
  cancelBooking,
  checkAvailability,
  getBookingsByDateRange,
} from '../controllers/bookings.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router: Router = express.Router();

// All booking routes require authentication
router.use(authenticate);

/**
 * POST /api/v1/bookings
 * Create a new booking
 */
router.post('/', createBooking);

/**
 * GET /api/v1/bookings/check-availability
 * Check room availability for date range
 */
router.get('/check-availability', checkAvailability);

/**
 * GET /api/v1/bookings/user
 * Get user's bookings
 */
router.get('/user', getUserBookings);

/**
 * GET /api/v1/bookings/host
 * Get host's bookings (as property owner)
 */
router.get('/host', getHostBookings);

/**
 * GET /api/v1/bookings/admin/date-range
 * Get bookings by date range (admin only)
 */
router.get('/admin/date-range', getBookingsByDateRange);

/**
 * GET /api/v1/bookings/:id
 * Get a specific booking
 */
router.get('/:id', getBooking);

/**
 * PATCH /api/v1/bookings/:id/status
 * Update booking status
 */
router.patch('/:id/status', updateBookingStatus);

/**
 * DELETE /api/v1/bookings/:id
 * Cancel a booking
 */
router.delete('/:id', cancelBooking);

export default router;
