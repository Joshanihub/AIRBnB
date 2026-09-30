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
import { authenticate, requireSuperAdmin, requireRole } from '../middleware/auth.middleware.js';
import { validateRequest, createBookingSchema, updateBookingStatusSchema } from '../middleware/validate.js';

const router: Router = express.Router();

// All booking routes require authentication
router.use(authenticate);

/**
 * POST /api/v1/bookings
 * Create a new booking
 */
router.post('/', validateRequest({ body: createBookingSchema }), createBooking);

/**
 * GET /api/v1/bookings/check-availability
 * Check room availability for date range
 */
router.get('/check-availability', checkAvailability);

/**
 * GET /api/v1/bookings/my
 * Get user's bookings
 */
router.get('/my', getUserBookings);

/**
 * GET /api/v1/bookings/host
 * Get host's bookings (as property owner)
 */
router.get('/host', requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), getHostBookings);

/**
 * GET /api/v1/bookings/admin/date-range
 * Get bookings by date range (admin only)
 */
router.get('/admin/date-range', requireSuperAdmin, getBookingsByDateRange);

/**
 * GET /api/v1/bookings/:id
 * Get a specific booking
 */
router.get('/:id', getBooking);

/**
 * PATCH /api/v1/bookings/:id/status
 * Update booking status
 */
router.patch('/:id/status', validateRequest({ body: updateBookingStatusSchema }), updateBookingStatus);

/**
 * DELETE /api/v1/bookings/:id
 * Cancel a booking
 */
router.delete('/:id', cancelBooking);

export default router;
