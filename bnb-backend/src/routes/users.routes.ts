import express, { Router } from 'express';
import {
  getUserProfile,
  getPublicUserProfile,
  updateUserProfile,
  upgradeToHost,
  getUserStats,
  updateTwoFactor,
  deactivateAccount,
  searchUsers,
  adminListUsers,
  adminGetUser,
  adminUpdateUser,
  adminResetUserPassword,
  adminSetTemporaryPassword,
  adminDeactivateUser,
  adminReactivateUser,
} from '../controllers/users.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/permissions.middleware.js';
import { validateRequest, updateProfileSchema, paginationQuery } from '../middleware/validate.js';

const router: Router = express.Router();

/**
 * Protected routes (require authentication)
 */

/**
 * GET /api/v1/users/profile
 * Get current user profile
 */
router.get('/profile', authenticate, getUserProfile);

/**
 * PATCH /api/v1/users/profile
 * Update user profile
 */
router.patch('/profile', authenticate, validateRequest({ body: updateProfileSchema }), updateUserProfile);

/**
 * GET /api/v1/users/stats
 * Get user stats
 */
router.get('/stats', authenticate, getUserStats);

/**
 * POST /api/v1/users/upgrade-to-host
 * Upgrade to host
 */
router.post('/upgrade-to-host', authenticate, upgradeToHost);

/**
 * PATCH /api/v1/users/two-factor
 * Update 2FA setting
 */
router.patch('/two-factor', authenticate, updateTwoFactor);

/**
 * DELETE /api/v1/users/account
 * Deactivate account
 */
router.delete('/account', authenticate, deactivateAccount);

/**
 * GET /api/v1/users/search
 * Search users (admin only)
 */
router.get('/search', authenticate, requirePermission('users_view_any'), searchUsers);

/**
 * ADMIN ROUTES (require users_manage or users_view_any permission)
 */

/**
 * GET /api/v1/admin/users
 * [ADMIN] List all users with pagination
 */
router.get('/admin/users', authenticate, requirePermission('users_view_any'), adminListUsers);

/**
 * GET /api/v1/admin/users/:userId
 * [ADMIN] Get single user details
 */
router.get('/admin/users/:userId', authenticate, requirePermission('users_view_any'), adminGetUser);

/**
 * PATCH /api/v1/admin/users/:userId
 * [ADMIN] Update user (role, status, etc.)
 */
router.patch('/admin/users/:userId', authenticate, requirePermission('users_manage'), adminUpdateUser);

/**
 * POST /api/v1/admin/users/:userId/reset-password
 * [ADMIN] Send password reset email
 */
router.post('/admin/users/:userId/reset-password', authenticate, requirePermission('users_reset_password'), adminResetUserPassword);

/**
 * POST /api/v1/admin/users/:userId/set-temporary-password
 * [ADMIN] Generate and set temporary password
 */
router.post('/admin/users/:userId/set-temporary-password', authenticate, requirePermission('users_manage'), adminSetTemporaryPassword);

/**
 * POST /api/v1/admin/users/:userId/deactivate
 * [ADMIN] Deactivate user
 */
router.post('/admin/users/:userId/deactivate', authenticate, requirePermission('users_manage'), adminDeactivateUser);

/**
 * POST /api/v1/admin/users/:userId/reactivate
 * [ADMIN] Reactivate user
 */
router.post('/admin/users/:userId/reactivate', authenticate, requirePermission('users_manage'), adminReactivateUser);

/**
 * Public routes
 */
router.get('/:userId/profile', getPublicUserProfile);

export default router;
