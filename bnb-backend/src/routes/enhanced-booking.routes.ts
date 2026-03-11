/**
 * Enhanced Booking Routes
 * Comprehensive booking management with calendar operations
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  checkAvailability,
  createBooking,
  getPropertyCalendar,
  blockDates,
  unblockDates,
  cancelBooking,
  getBookingDetails,
  updateBookingStatus,
  getUserBookings,
  getHostBookings
} from '../controllers/enhanced-booking.controller.js';

const router = Router();

// Public routes (no authentication required)
router.post('/check-availability', checkAvailability);

// Protected routes (require authentication)
router.use(authenticate);

// Guest booking operations
router.post('/', createBooking);
router.get('/my-bookings', getUserBookings);
router.get('/:id', getBookingDetails);
router.post('/:id/cancel', cancelBooking);

// Calendar operations
router.get('/property/:id/calendar', getPropertyCalendar);

// Host operations (protected by permission middleware in controllers)
router.post('/property/:id/block-dates', blockDates);
router.delete('/blocked-dates/:blockedDateId', unblockDates);

// Admin operations (protected by permission middleware in controllers)
router.put('/:id/status', updateBookingStatus);
router.get('/host/bookings', getHostBookings);

export default router;
