/**
 * Enhanced Admin Dashboard Routes
 * Comprehensive platform management endpoints
 */

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as adminDashboardController from '../controllers/admin-dashboard.controller.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';

const router = Router();

// All admin dashboard routes require super admin authentication
router.use(requireSuperAdmin);

// Rate limiting for admin endpoints
const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many admin requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all routes
router.use(adminRateLimit);

/**
 * @route GET /api/v1/admin/dashboard/overview
 * @desc Get comprehensive dashboard overview
 * @access Super Admin
 */
router.get('/dashboard/overview', adminDashboardController.getDashboardOverview);

/**
 * @route GET /api/v1/admin/dashboard/users
 * @desc Get user management data
 * @access Super Admin
 */
router.get('/dashboard/users', adminDashboardController.getUserManagement);

/**
 * @route GET /api/v1/admin/dashboard/properties
 * @desc Get property management data
 * @access Super Admin
 */
router.get('/dashboard/properties', adminDashboardController.getPropertyManagement);

/**
 * @route GET /api/v1/admin/dashboard/bookings
 * @desc Get booking management data
 * @access Super Admin
 */
router.get('/dashboard/bookings', adminDashboardController.getBookingManagement);

/**
 * @route GET /api/v1/admin/dashboard/system/health
 * @desc Get system health metrics
 * @access Super Admin
 */
router.get('/dashboard/system/health', adminDashboardController.getSystemHealth);

/**
 * @route GET /api/v1/admin/dashboard/activity
 * @desc Get recent platform activity
 * @access Super Admin
 */
router.get('/dashboard/activity', adminDashboardController.getRecentActivity);

/**
 * @route GET /api/v1/admin/dashboard/analytics
 * @desc Get platform analytics
 * @access Super Admin
 */
router.get('/dashboard/analytics', adminDashboardController.getPlatformAnalytics);

/**
 * @route GET /api/v1/admin/dashboard/settings
 * @desc Get admin settings
 * @access Super Admin
 */
router.get('/dashboard/settings', adminDashboardController.getAdminSettings);

/**
 * @route PUT /api/v1/admin/dashboard/settings
 * @desc Update admin settings
 * @access Super Admin
 */
router.put('/dashboard/settings', adminDashboardController.updateAdminSettings);

/**
 * @route POST /api/v1/admin/users/:userId/action
 * @desc Perform user action (activate, deactivate, suspend, ban, etc.)
 * @access Super Admin
 */
router.post('/users/:userId/action', adminDashboardController.performUserAction);

/**
 * @route POST /api/v1/admin/properties/:propertyId/action
 * @desc Perform property action (publish, unpublish, feature, flag, etc.)
 * @access Super Admin
 */
router.post('/properties/:propertyId/action', adminDashboardController.performPropertyAction);

export default router;
