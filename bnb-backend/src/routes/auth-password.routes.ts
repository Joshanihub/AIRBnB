/**
 * Auth Routes
 * Password reset, change, and related authentication operations
 */

import { Router } from 'express';
import { authenticate } from '@/middleware/auth.middleware';
import { requirePermission } from '@/middleware/permissions.middleware';
import {
  handleChangePassword,
  handleForgotPassword,
  handleResetPassword,
  handleAdminForcePasswordReset,
} from '@/controllers/auth-password.controller';

const router = Router();

/**
 * Public routes (no authentication required)
 */

// POST /api/v1/auth/forgot-password
// Initiate password reset for any user
router.post('/forgot-password', handleForgotPassword);

// POST /api/v1/auth/reset-password
// Complete password reset with token
router.post('/reset-password', handleResetPassword);

/**
 * Protected routes (authentication required)
 */

// POST /api/v1/auth/change-password
// Change own password
router.post(
  '/change-password',
  authenticate,
  handleChangePassword
);

/**
 * Admin routes (authentication + permission required)
 */

// POST /api/v1/admin/users/:userId/force-password-reset
// Admin forces password reset for a user
router.post(
  '/admin/users/:userId/force-password-reset',
  authenticate,
  requirePermission('users_reset_password'),
  handleAdminForcePasswordReset
);

export default router;
