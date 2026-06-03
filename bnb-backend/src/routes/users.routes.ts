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
} from '../controllers/users.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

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
router.patch('/profile', authenticate, updateUserProfile);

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
router.get('/search', authenticate, searchUsers);

/**
 * GET /api/v1/users/:userId/profile
 * Get public user profile
 */
router.get('/:userId/profile', getPublicUserProfile);

export default router;
