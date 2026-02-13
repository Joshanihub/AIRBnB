/**
 * Admin Management Routes
 * Super Admin endpoints for comprehensive system management
 */

import { Router } from 'express';
import {
  getDashboardStats,
  getRecentActivity,
  getAllUsers,
  getAllProperties,
  updateUser,
  updateProperty,
  verifyToken
} from '../controllers/admin.controller.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';

const router = Router();

/**
 * @route   GET /api/v1/admin/stats
 * @desc    Get comprehensive dashboard statistics
 * @access  Super Admin
 */
router.get('/stats', requireSuperAdmin, getDashboardStats);

/**
 * @route   GET /api/v1/admin/activity
 * @desc    Get recent admin activity
 * @access  Super Admin
 */
router.get('/activity', requireSuperAdmin, getRecentActivity);

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get all users with pagination and filtering
 * @access  Super Admin
 */
router.get('/users', requireSuperAdmin, getAllUsers);

/**
 * @route   PUT /api/v1/admin/users/:id
 * @desc    Update user status or role
 * @access  Super Admin
 */
router.put('/users/:id', requireSuperAdmin, updateUser);

/**
 * @route   GET /api/v1/admin/properties
 * @desc    Get all properties with pagination and filtering
 * @access  Super Admin
 */
router.get('/properties', requireSuperAdmin, getAllProperties);

/**
 * @route   PUT /api/v1/admin/properties/:id
 * @desc    Update property status
 * @access  Super Admin
 */
router.put('/properties/:id', requireSuperAdmin, updateProperty);

/**
 * @route   GET /api/v1/admin/verify-token
 * @desc    Verify admin token
 * @access  Super Admin
 */
router.get('/verify-token', requireSuperAdmin, verifyToken);

export default router;
