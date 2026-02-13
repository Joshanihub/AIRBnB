/**
 * Admin API Routes
 * Platform management for SUPER_ADMIN users only
 */

import { Router } from 'express';
import { AdminService } from '../../services/admin.service.js';
import { AuditService } from '../../services/audit.service.js';
import { requireAuth, requireSuperAdmin, auditAccess, AuthenticatedRequest } from '../../middleware/enhanced-rbac.middleware.js';
import { validateRequest } from '../../middleware/validation.middleware.js';
import {
  AdminUserFiltersSchema,
  AdminHostFiltersSchema,
  AdminPropertyFiltersSchema,
  AdminApproveHostSchema,
  AdminRejectHostSchema,
  AdminSuspendHostSchema,
  BookingFiltersSchema
} from '../../validation/schemas.js';
import { BookingStatus } from '@prisma/client';

const router = Router();
const adminService = new AdminService();

// All admin routes require SUPER_ADMIN role and audit logging
router.use(requireAuth, requireSuperAdmin, auditAccess);

/**
 * @route   GET /api/admin/overview
 * @desc    Get platform overview/dashboard metrics
 * @access  SUPER_ADMIN
 */
router.get(
  '/overview',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { period } = req.query;

      const overview = await adminService.getPlatformOverview(
        period as 'today' | 'week' | 'month' | 'year'
      );

      res.json({
        success: true,
        data: overview
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  SUPER_ADMIN
 */
router.get(
  '/users',
  validateRequest(AdminUserFiltersSchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await adminService.getUsers(req.query);

      res.json({
        success: true,
        data: result.users,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/admin/users/:id/ban
 * @desc    Ban/unban user
 * @access  SUPER_ADMIN
 */
router.post(
  '/users/:id/ban',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { ban, reason } = req.body;

      if (ban && !reason) {
        return res.status(400).json({
          success: false,
          error: 'REASON_REQUIRED',
          message: 'Ban reason is required'
        });
      }

      const user = await adminService.toggleUserBan(
        parseInt(req.params.id),
        req.user!.id,
        ban,
        reason
      );

      res.json({
        success: true,
        data: user,
        message: ban ? 'User banned successfully' : 'User unbanned successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user
 * @access  SUPER_ADMIN
 */
router.delete(
  '/users/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'REASON_REQUIRED',
          message: 'Deletion reason is required'
        });
      }

      const user = await adminService.deleteUser(
        parseInt(req.params.id),
        req.user!.id,
        reason
      );

      res.json({
        success: true,
        data: user,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/hosts
 * @desc    Get all hosts with filters
 * @access  SUPER_ADMIN
 */
router.get(
  '/hosts',
  validateRequest(AdminHostFiltersSchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await adminService.getHosts(req.query);

      res.json({
        success: true,
        data: result.hosts,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/admin/hosts/:id/verify
 * @desc    Verify host
 * @access  SUPER_ADMIN
 */
router.post(
  '/hosts/:id/verify',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { notes } = req.body;

      const host = await adminService.verifyHost(
        parseInt(req.params.id),
        req.user!.id,
        notes
      );

      res.json({
        success: true,
        data: host,
        message: 'Host verified successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/admin/hosts/:id/reject
 * @desc    Reject host verification
 * @access  SUPER_ADMIN
 */
router.post(
  '/hosts/:id/reject',
  validateRequest(AdminRejectHostSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const host = await adminService.rejectHost(
        parseInt(req.params.id),
        req.user!.id,
        req.body.reason
      );

      res.json({
        success: true,
        data: host,
        message: 'Host verification rejected'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/admin/hosts/:id/suspend
 * @desc    Suspend/unsuspend host
 * @access  SUPER_ADMIN
 */
router.post(
  '/hosts/:id/suspend',
  validateRequest(AdminSuspendHostSchema),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { suspend, reason } = req.body;

      const result = await adminService.toggleHostSuspension(
        parseInt(req.params.id),
        req.user!.id,
        suspend,
        reason
      );

      res.json({
        success: true,
        data: result,
        message: suspend ? 'Host suspended successfully' : 'Host unsuspended successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/properties
 * @desc    Get all properties with filters
 * @access  SUPER_ADMIN
 */
router.get(
  '/properties',
  validateRequest(AdminPropertyFiltersSchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await adminService.getProperties(req.query);

      res.json({
        success: true,
        data: result.properties,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/bookings
 * @desc    Get all bookings with filters
 * @access  SUPER_ADMIN
 */
router.get(
  '/bookings',
  validateRequest(BookingFiltersSchema, 'query'),
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { startDate, endDate, ...rest } = req.query;

      const result = await adminService.getBookings({
        ...rest,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined
      });

      res.json({
        success: true,
        data: result.bookings,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/analytics/payments
 * @desc    Get payment analytics
 * @access  SUPER_ADMIN
 */
router.get(
  '/analytics/payments',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { startDate, endDate, groupBy } = req.query;

      const analytics = await adminService.getPaymentAnalytics({
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        groupBy: groupBy as 'day' | 'week' | 'month'
      });

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/admin/audit-logs
 * @desc    Get audit logs
 * @access  SUPER_ADMIN
 */
router.get(
  '/audit-logs',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { actorId, targetType, targetId, action, startDate, endDate, page, limit } = req.query;

      const auditService = new AuditService();

      const result = await auditService.getLogs({
        actorId: actorId as string,
        targetType: targetType as string,
        targetId: targetId as string,
        action: action as any,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined
      });

      res.json({
        success: true,
        data: result.logs,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
