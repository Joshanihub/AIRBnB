/**
 * Super Admin Routes
 * All routes require super admin role
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireSuperAdmin, superAdminAuditLogger } from '../middleware/super-admin.middleware.js';
import {
  handleGetOverview,
  handleGetUsers,
  handleGetHosts,
  handleGetBookings,
  handleGetPayments,
  handleGetAuditLogs,
  handleGetHealth,
  handleGetProperties,
  handleApproveHost,
  handleSuspendHost,
  handleDeactivateUser,
  handleReactivateUser,
  handleBanUser,
  handleCancelBooking,
  handleRefundBooking,
  handleUpdateUser,
  handleUpdateBookingStatus,
} from '../controllers/super-admin.controller.js';

const router = Router();

/**
 * All routes require authentication + super admin role
 */

// Apply middleware to all routes
router.use(authenticate);
router.use(requireSuperAdmin);
router.use(superAdminAuditLogger);

/**
 * GET /api/v1/super-admin/overview
 * Get platform statistics and overview
 */
router.get('/overview', handleGetOverview);

/**
 * GET /api/v1/super-admin/users
 * Get all users with pagination and filters
 * Query params: page, limit, search, filter (role)
 */
router.get('/users', handleGetUsers);

/**
 * GET /api/v1/super-admin/hosts
 * Get all hosts with approval status
 * Query params: page, limit, search, filter (all|approved|pending)
 */
router.get('/hosts', handleGetHosts);

/**
 * GET /api/v1/super-admin/bookings
 * Get all bookings
 * Query params: page, limit, filter (all|pending|confirmed|completed|cancelled)
 */
router.get('/bookings', handleGetBookings);

/**
 * GET /api/v1/super-admin/payments
 * Get all payments
 * Query params: page, limit, filter (all|pending|completed|failed|refunded)
 */
router.get('/payments', handleGetPayments);

/**
 * GET /api/v1/super-admin/audit-logs
 * Get super admin audit logs
 * Query params: page, limit, filter (action type)
 */
router.get('/audit-logs', handleGetAuditLogs);

/**
 * GET /api/v1/super-admin/health
 * Get system health status
 */
router.get('/health', handleGetHealth);

/**
 * GET /api/v1/super-admin/properties
 * Get all properties/rooms
 * Query params: page, limit, search, filter (all|active|inactive)
 */
router.get('/properties', handleGetProperties);

/**
 * POST /api/v1/super-admin/hosts/:hostId/approve
 * Approve a host
 */
router.post('/hosts/:hostId/approve', handleApproveHost);

/**
 * POST /api/v1/super-admin/hosts/:hostId/suspend
 * Suspend/reject a host
 * Body: { reason: string }
 */
router.post('/hosts/:hostId/suspend', handleSuspendHost);

/**
 * POST /api/v1/super-admin/users/:userId/deactivate
 * Deactivate a user account
 * Body: { reason: string }
 */
router.post('/users/:userId/deactivate', handleDeactivateUser);

/**
 * POST /api/v1/super-admin/users/:userId/reactivate
 * Reactivate a user account
 */
router.post('/users/:userId/reactivate', handleReactivateUser);

/**
 * POST /api/v1/super-admin/users/:userId/ban
 * Ban a user (permanent)
 * Body: { reason: string }
 */
router.post('/users/:userId/ban', handleBanUser);

/**
 * POST /api/v1/super-admin/bookings/:bookingId/cancel
 * Cancel a booking
 * Body: { reason: string }
 */
router.post('/bookings/:bookingId/cancel', handleCancelBooking);

/**
 * POST /api/v1/super-admin/bookings/:bookingId/refund
 * Process a refund for a booking
 * Body: { amount: number, reason: string }
 */
router.post('/bookings/:bookingId/refund', handleRefundBooking);

/**
 * PATCH /api/v1/super-admin/users/:userId
 * Update user information
 * Body: { name?: string, email?: string, phone?: string, role?: string }
 */
router.patch('/users/:userId', handleUpdateUser);

/**
 * PATCH /api/v1/super-admin/bookings/:bookingId/status
 * Update booking status
 * Body: { status: string, reason?: string }
 */
router.patch('/bookings/:bookingId/status', handleUpdateBookingStatus);

export default router;
