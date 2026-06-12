/**
 * Auth Password Controller
 * Handles HTTP requests for password-related operations
 */

import { Request, Response } from 'express';
import {
  changePassword,
  requestPasswordReset,
  resetPasswordWithToken,
  adminResetUserPassword,
} from '../services/auth-password.service.js';
import logger from '../utils/logger.js';

/**
 * POST /api/v1/auth/change-password
 * Authenticated user changes their own password
 */
export async function handleChangePassword(req: Request, res: Response) {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user?.id;
    const userEmail = req.user?.email;

    // Validate inputs
    if (!userId || !userEmail) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        error: 'Missing required fields: currentPassword, newPassword, confirmPassword',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        error: 'New password must be different from current password',
      });
    }

    // Call service
    const result = await changePassword(String(userId), currentPassword, newPassword, userEmail);

    if (!result.success) {
      return res.status(400).json({
        error: result.message,
        ...result,
      });
    }

    logger.info(`[CHANGE_PASSWORD_ENDPOINT] ✓ Success for user ${userId}`);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    logger.error('[CHANGE_PASSWORD_ENDPOINT] Error:', error);
    return res.status(500).json({
      error: 'Failed to change password. Please try again.',
    });
  }
}

/**
 * POST /api/v1/auth/forgot-password
 * Initiate password reset for any user
 */
export async function handleForgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const result = await requestPasswordReset(email);

    // Always return success for security (don't reveal if email exists)
    return res.status(200).json(result);
  } catch (error) {
    logger.error('[FORGOT_PASSWORD_ENDPOINT] Error:', error);
    return res.status(200).json({
      success: true,
      message: 'If an account exists with this email, you will receive a password reset link.',
    });
  }
}

/**
 * POST /api/v1/auth/reset-password
 * Complete password reset with token from email
 */
export async function handleResetPassword(req: Request, res: Response) {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Reset token is required' });
    }

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({
        error: 'Missing required fields: newPassword, confirmPassword',
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match' });
    }

    const result = await resetPasswordWithToken(token, newPassword);

    if (!result.success) {
      return res.status(400).json({
        error: result.message,
        ...result,
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    logger.error('[RESET_PASSWORD_ENDPOINT] Error:', error);
    return res.status(500).json({
      error: 'Failed to reset password. Please try again.',
    });
  }
}

/**
 * POST /api/v1/admin/users/:userId/force-password-reset
 * Admin forces password reset for a user
 * Requires: users_reset_password permission
 */
export async function handleAdminForcePasswordReset(req: Request, res: Response) {
  try {
    const { userId } = req.params;
    const adminId = req.user?.id;
    const userEmail = req.body?.userEmail;

    if (!userId || !userEmail) {
      return res.status(400).json({
        error: 'Missing required fields: userId, userEmail',
      });
    }

    if (!adminId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const result = await adminResetUserPassword(userId, userEmail, String(adminId));

    if (!result.success) {
      return res.status(400).json({
        error: result.message,
        ...result,
      });
    }

    logger.info(`[ADMIN_FORCE_RESET] ✓ Reset initiated by ${adminId} for user ${userId}`);

    return res.status(200).json(result);
  } catch (error) {
    logger.error('[ADMIN_FORCE_RESET] Error:', error);
    return res.status(500).json({
      error: 'Failed to reset password. Please try again.',
    });
  }
}
