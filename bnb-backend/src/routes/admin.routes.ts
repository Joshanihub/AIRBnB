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
  getExpenses,
  createExpense,
  deleteExpense,
  getExpenseCategories
} from '../controllers/admin.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { validateRequest, anyUuidParams, paginationQuery } from '../middleware/validate.js';

const router: Router = express.Router();

/**
 * GET /api/v1/admin/feature-enabled
 * Check if admin features are enabled (public endpoint)
 */
router.get('/feature-enabled', (req, res) => {
  // Backend determines if admin features are available
  // This replaces the insecure NEXT_PUBLIC_ENABLE_SUPER_ADMIN
  const adminFeaturesEnabled = process.env.ADMIN_SETUP_ENABLED === 'true';

  res.json({
    enabled: adminFeaturesEnabled,
    message: adminFeaturesEnabled
      ? 'Admin features are available'
      : 'Admin features are disabled'
  });
});

/**
 * All other admin routes require authentication and admin role
 */
router.use(authenticate);
router.use(requireAdmin);

/**
 * GET /api/v1/admin/stats
 * Get platform statistics
 */
router.get('/stats', getPlatformStats);

/**
 * GET /api/v1/admin/users
 * Get all users
 */
router.get('/users', getAllUsers);

/**
 * GET /api/v1/admin/bookings
 * Get all bookings
 */
router.get('/bookings', getAllBookings);

/**
 * GET /api/v1/admin/payments
 * Get all payments
 */
router.get('/payments', getAllPayments);

/**
 * GET /api/v1/admin/rooms
 * Get all rooms
 */
router.get('/rooms', getAllRooms);

/**
 * POST /api/v1/admin/users/:userId/deactivate
 * Deactivate user
 */
router.post('/users/:userId/deactivate', validateRequest({ params: anyUuidParams }), deactivateUser);
router.post('/users/:userId/activate', validateRequest({ params: anyUuidParams }), activateUser);

/**
 * POST /api/v1/admin/rooms/:roomId/ban
 * Ban room
 */
router.post('/rooms/:roomId/ban', banRoom);
router.post('/rooms/:roomId/unban', unbanRoom);
router.post('/reviews/:reviewId/hide', hideReview);

/**
 * POST /api/v1/admin/reviews/:reviewId/unhide
 * Unhide review
 */
router.post('/reviews/:reviewId/unhide', unhideReview);

/**
 * GET /api/v1/admin/analytics/payments
 * Get payment analytics
 */
router.get('/analytics/payments', getPaymentAnalytics);

/**
 * GET /api/v1/admin/analytics/bookings
 * Get booking analytics
 */
router.get('/analytics/bookings', getBookingAnalytics);

/**
 * GET /api/v1/admin/expenses
 * Get platform expenses
 */
router.get('/expenses', getExpenses);

/**
 * POST /api/v1/admin/expenses
 * Create an expense
 */
router.post('/expenses', createExpense);

/**
 * DELETE /api/v1/admin/expenses/:id
 * Delete an expense
 */
router.delete('/expenses/:id', deleteExpense);

/**
 * GET /api/v1/admin/expense-categories
 * Get expense categories
 */
router.get('/expense-categories', getExpenseCategories);

export default router;
