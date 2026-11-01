/**
 * Auth Service - Password Management
 * Handles password changes, resets, and verification
 * Migrated from Supabase to Prisma + bcrypt
 */

import { prisma } from './prisma.service.js';
import authService from './auth.service.js';
import { validatePassword } from '../utils/password-validator.js';
import logger from '../utils/logger.js';
import { sendEmail } from './email.service.js';
import crypto from 'crypto';

interface ChangePasswordResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Change current user's password
 * Requires verification of current password
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  userEmail: string
): Promise<ChangePasswordResult> {
  try {
    logger.info(`[PASSWORD_CHANGE] Attempt for user ${userId}`);

    // Validate new password strength
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      logger.warn(`[PASSWORD_CHANGE] Weak password for ${userId}: ${validation.error}`);
      return {
        success: false,
        message: validation.error || 'Password does not meet strength requirements',
      };
    }

    // Verify current password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });

    if (!user || !user.passwordHash) {
      logger.warn(`[PASSWORD_CHANGE] User ${userId} not found or has no password`);
      return {
        success: false,
        message: 'Current password is incorrect',
      };
    }

    const isValid = await authService.verifyPassword(currentPassword, user.passwordHash);
    if (!isValid) {
      logger.warn(`[PASSWORD_CHANGE] Current password verification failed for ${userId}`);
      return {
        success: false,
        message: 'Current password is incorrect',
      };
    }

    // Update password
    await authService.updatePassword(userId, currentPassword, newPassword);

    // Log the password change action
    await logPasswordChange(userId, 'password_changed', userEmail);

    // Send notification email
    await sendPasswordChangeEmail(userEmail);

    logger.info(`[PASSWORD_CHANGE] ✓ Password successfully changed for user ${userId}`);

    return {
      success: true,
      message: 'Password changed successfully. Please log in again.',
    };
  } catch (error) {
    logger.error(`[PASSWORD_CHANGE] Unexpected error for ${userId}:`, error);
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again.',
    };
  }
}

/**
 * Initiate password reset via email
 * Sends reset link to user's email
 */
export async function requestPasswordReset(email: string): Promise<ChangePasswordResult> {
  try {
    logger.info(`[PASSWORD_RESET_REQUEST] Initiated for email: ${email}`);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return success message (security best practice - don't reveal if email exists)
    if (!user) {
      logger.info(`[PASSWORD_RESET_REQUEST] Email not found: ${email} (security: returning success)`);
      return {
        success: true,
        message: 'If an account exists with this email, you will receive a password reset link.',
      };
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    // Store token in database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: resetToken,
        resetTokenExpiry: resetTokenExpiry,
      },
    });

    // Send reset email
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${resetToken}`;

    await sendEmail({
      to: email,
      subject: 'Reset your Hearth password',
      text: `Click this link to reset your password: ${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you did not request this, please ignore this email.`,
      html: `
        <h2>Reset Your Password</h2>
        <p>Click the link below to reset your Hearth account password:</p>
        <p><a href="${resetUrl}">Reset Password</a></p>
        <p>This link expires in 1 hour.</p>
        <p>If you did not request this, please ignore this email.</p>
      `,
    });

    logger.info(`[PASSWORD_RESET_REQUEST] ✓ Email sent to ${email}`);

    return {
      success: true,
      message: 'Password reset link sent to your email',
    };
  } catch (error) {
    logger.error(`[PASSWORD_RESET_REQUEST] Error for ${email}:`, error);
    return {
      success: true, // Still success for security
      message: 'If an account exists with this email, you will receive a password reset link.',
    };
  }
}

/**
 * Verify and apply password reset token
 * Called after user clicks link in email
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  try {
    logger.info('[PASSWORD_RESET_TOKEN] Attempting token verification');

    // Validate new password
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      return {
        success: false,
        message: validation.error || 'Password does not meet strength requirements',
      };
    }

    // Find user with this token
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date(), // Token must not be expired
        },
      },
    });

    if (!user) {
      logger.warn('[PASSWORD_RESET_TOKEN] Token invalid or expired');
      return {
        success: false,
        message: 'Reset link is invalid or expired. Please request a new one.',
      };
    }

    // Reset password and clear token
    await authService.resetPassword(user.id, newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    // Log the action
    await logPasswordChange(user.id, 'password_reset_completed', user.email);

    logger.info(`[PASSWORD_RESET_TOKEN] ✓ Password reset successful for user ${user.id}`);

    return {
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    };
  } catch (error) {
    logger.error('[PASSWORD_RESET_TOKEN] Unexpected error:', error);
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again.',
    };
  }
}

/**
 * Admin forces password reset for a user
 * User will receive email with reset link
 */
export async function adminResetUserPassword(
  userId: string,
  userEmail: string,
  adminId: string
): Promise<ChangePasswordResult> {
  try {
    logger.info(`[ADMIN_PASSWORD_RESET] Initiated by admin ${adminId} for user ${userId}`);

    // Trigger the normal password reset flow
    const result = await requestPasswordReset(userEmail);

    if (result.success) {
      // Log the admin action
      await logPasswordChange(userId, 'admin_reset_requested', userEmail, adminId);
      logger.info(`[ADMIN_PASSWORD_RESET] ✓ Reset email sent to ${userEmail}`);
    }

    return {
      success: result.success,
      message: result.success ? 'Password reset email sent to user' : 'Failed to send password reset email',
    };
  } catch (error) {
    logger.error(`[ADMIN_PASSWORD_RESET] Error for ${userId}:`, error);
    return {
      success: false,
      message: 'An unexpected error occurred',
    };
  }
}

/**
 * Log password change action to audit log
 */
async function logPasswordChange(
  userId: string,
  action: 'password_changed' | 'admin_reset_requested' | 'password_reset_completed',
  userEmail: string,
  performedBy?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId,
        action,
        details: {
          email: userEmail,
          timestamp: new Date().toISOString(),
          performedBy: performedBy || userId,
        },
        createdAt: new Date(),
      },
    });
  } catch (error) {
    logger.error(`[AUDIT_LOG] Failed to log password change:`, error);
    // Don't fail the operation if audit log fails
  }
}

/**
 * Send password change confirmation email
 */
async function sendPasswordChangeEmail(email: string) {
  try {
    await sendEmail({
      to: email,
      subject: 'Your Hearth password was changed',
      text: 'Your Hearth account password was changed. If you did not make this change, reset your password immediately and contact support.',
      html: '<p>Your Hearth account password was changed.</p><p>If you did not make this change, reset your password immediately and contact support.</p>',
    });
  } catch (error) {
    logger.error(`[EMAIL] Failed to send confirmation email:`, error);
    // Don't fail the operation if email fails
  }
}
