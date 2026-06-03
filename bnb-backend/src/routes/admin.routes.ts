import express, { Router } from 'express';
import {
  getPlatformStats,
  getAllUsers,
  getAllBookings,
  getAllPayments,
  getAllRooms,
  deactivateUser,
  activateUser,
  banRoom,
  unbanRoom,
  hideReview,
  unhideReview,
  getPaymentAnalytics,
  getBookingAnalytics,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router: Router = express.Router();

/**
 * All admin routes require authentication and admin role
 * (checked in controller middleware)
 */

/**
 * GET /api/v1/admin/stats
 * Get platform statistics
 */
router.get('/stats', authenticate, getPlatformStats);

/**
 * GET /api/v1/admin/users
 * Get all users
 */
router.get('/users', authenticate, getAllUsers);

/**
 * GET /api/v1/admin/bookings
 * Get all bookings
 */
router.get('/bookings', authenticate, getAllBookings);

/**
 * GET /api/v1/admin/payments
 * Get all payments
 */
router.get('/payments', authenticate, getAllPayments);

/**
 * GET /api/v1/admin/rooms
 * Get all rooms
 */
router.get('/rooms', authenticate, getAllRooms);

/**
 * POST /api/v1/admin/users/:userId/deactivate
 * Deactivate user
 */
router.post('/users/:userId/deactivate', authenticate, deactivateUser);

/**
 * POST /api/v1/admin/users/:userId/activate
 * Activate user
 */
router.post('/users/:userId/activate', authenticate, activateUser);

/**
 * POST /api/v1/admin/rooms/:roomId/ban
 * Ban room
 */
router.post('/rooms/:roomId/ban', authenticate, banRoom);

/**
 * POST /api/v1/admin/rooms/:roomId/unban
 * Unban room
 */
router.post('/rooms/:roomId/unban', authenticate, unbanRoom);

/**
 * POST /api/v1/admin/reviews/:reviewId/hide
 * Hide review
 */
router.post('/reviews/:reviewId/hide', authenticate, hideReview);

/**
 * POST /api/v1/admin/reviews/:reviewId/unhide
 * Unhide review
 */
router.post('/reviews/:reviewId/unhide', authenticate, unhideReview);

/**
 * GET /api/v1/admin/analytics/payments
 * Get payment analytics
 */
router.get('/analytics/payments', authenticate, getPaymentAnalytics);

/**
 * GET /api/v1/admin/analytics/bookings
 * Get booking analytics
 */
router.get('/analytics/bookings', authenticate, getBookingAnalytics);

export default router;
