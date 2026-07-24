/**
 * Super Admin Routes
 * All routes require super admin role
 */

import { z } from 'zod';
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
  handleGetSystemSettings,
  handleGetProperties,
  handleUpdateSystemSettings,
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
import { validateRequest, anyUuidParams, updateProfileSchema, updateBookingStatusSchema } from '../middleware/validate.js';

const router = Router();

// Shared body schemas for super-admin actions
const reasonBody = z.object({ reason: z.string().min(1).max(500) });
const reasonBodyOptional = z.object({ reason: z.string().max(500).optional() });
const refundBody = z.object({ amount: z.coerce.number().positive(), reason: z.string().min(1).max(500) });
const systemSettingsBody = z.object({
  platformName: z.string().min(1).max(80),
  maintenanceMode: z.boolean(),
  registrationEnabled: z.boolean(),
  maxPropertiesPerHost: z.coerce.number().int().min(1).max(1000),
  commissionRate: z.coerce.number().min(0).max(50),
  supportEmail: z.string().email(),
  emergencyMode: z.boolean(),
  apiRateLimit: z.coerce.number().int().min(100).max(100000),
  sessionTimeout: z.coerce.number().int().min(1).max(720),
});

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
 * GET/PUT /api/v1/super-admin/system-settings
 * Get and update platform-wide system settings
 */
router.get('/system-settings', handleGetSystemSettings);
router.put('/system-settings', validateRequest({ body: systemSettingsBody }), handleUpdateSystemSettings);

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
router.post('/hosts/:hostId/approve', validateRequest({ params: anyUuidParams }), handleApproveHost);
router.post('/hosts/:hostId/suspend', validateRequest({ params: anyUuidParams, body: reasonBody }), handleSuspendHost);

/**
 * POST /api/v1/super-admin/users/:userId/deactivate
 * Deactivate a user account
 * Body: { reason: string }
 */
router.post('/users/:userId/deactivate', validateRequest({ params: anyUuidParams, body: reasonBody }), handleDeactivateUser);
router.post('/users/:userId/reactivate', validateRequest({ params: anyUuidParams }), handleReactivateUser);
router.post('/users/:userId/ban', validateRequest({ params: anyUuidParams, body: reasonBody }), handleBanUser);

/**
 * POST /api/v1/super-admin/bookings/:bookingId/cancel
 * Cancel a booking
 * Body: { reason: string }
 */
router.post('/bookings/:bookingId/cancel', validateRequest({ params: anyUuidParams, body: reasonBody }), handleCancelBooking);
router.post('/bookings/:bookingId/refund', validateRequest({ params: anyUuidParams, body: refundBody }), handleRefundBooking);

/**
 * PATCH /api/v1/super-admin/users/:userId
 * Update user information
 * Body: { name?: string, email?: string, phone?: string, role?: string }
 */
router.patch('/users/:userId', validateRequest({ params: anyUuidParams, body: updateProfileSchema.partial() }), handleUpdateUser);
router.patch('/bookings/:bookingId/status', validateRequest({ params: anyUuidParams, body: updateBookingStatusSchema }), handleUpdateBookingStatus);

export default router;
