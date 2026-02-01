import { Request, Response } from 'express';
import crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import logger from '../utils/logger';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';
import { createAuditLog, sensitiveActionRateLimit } from '../middleware/audit.middleware';

/**
 * Forgot Password - Send Reset OTP
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Don't reveal account existence for security
      return res.json({ message: 'If an account exists, an OTP has been sent.' });
    }

    const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await prisma.passwordReset.upsert({
      where: { id: user.id },
      update: { token: otpValue, expires_at: expiresAt },
      create: { user_id: user.id, token: otpValue, expires_at: expiresAt }
    });

    // Log the password reset attempt
    await createAuditLog({
      user_id: user.id,
      action: 'PASSWORD_RESET_REQUEST',
      entity: 'user',
      entity_id: user.id,
      ip_address: req.ip || 'unknown',
      user_agent: req.get('User-Agent') || 'unknown'
    });

    // In production: Send real email here
    logger.info(`Password Reset OTP for ${email}: ${otpValue}`);

    res.json({ message: 'If an account exists, an OTP has been sent.' });
  } catch (error: any) {
    logger.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Reset Password with OTP
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or OTP' });
    }

    const resetRecord = await prisma.passwordReset.findFirst({
      where: {
        user_id: user.id,
        token: otp,
        expires_at: { gt: new Date() }
      }
    });

    if (!resetRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update user password
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { password_hash: hashedPassword }
      });

      // Delete the reset token
      await tx.passwordReset.delete({
        where: { id: resetRecord.id }
      });

      // Log the password reset
      await createAuditLog({
        user_id: user.id,
        action: 'PASSWORD_RESET_SUCCESS',
        entity: 'user',
        entity_id: user.id,
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error: any) {
    logger.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get Security Activity Log
 */
export const getSecurityActivity = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    const { page = 1, limit = 20 } = req.query;

    const activities = await prisma.auditLog.findMany({
      where: { user_id },
      orderBy: { created_at: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      select: {
        id: true,
        action: true,
        entity: true,
        entity_id: true,
        ip_address: true,
        created_at: true
      }
    });

    const total = await prisma.auditLog.count({
      where: { user_id }
    });

    res.json({
      activities,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    logger.error('Get security activity error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Enable Two-Factor Authentication
 */
export const enableTwoFactor = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id!;
    const { phoneNumber } = req.body;

    // Generate OTP for 2FA setup
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.phoneOtp.upsert({
      where: { id: phoneNumber },
      update: { otp, expires_at: expiresAt },
      create: { id: phoneNumber, otp, expires_at: expiresAt, user: { connect: { id: user_id! } } }
    });

    // Log 2FA setup attempt
    await createAuditLog({
      user_id,
      action: 'TWO_FACTOR_SETUP_REQUEST',
      entity: 'user',
      entity_id: user_id,
      ip_address: req.ip || 'unknown',
      user_agent: req.get('User-Agent') || 'unknown',
      new_values: { phone: phoneNumber }
    });

    // In production: Send real SMS here
    logger.info(`2FA Setup OTP for ${phoneNumber}: ${otp}`);

    res.json({ message: 'OTP sent to your phone for 2FA setup' });
  } catch (error: any) {
    logger.error('Enable 2FA error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Verify Two-Factor Authentication
 */
export const verifyTwoFactor = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id!;
    const { phoneNumber, otp } = req.body;

    const otpRecord = await prisma.phoneOtp.findFirst({
      where: {
        id: phoneNumber,
        otp,
        expires_at: { gt: new Date() }
      }
    });

    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Enable 2FA for user
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user_id },
        data: { 
          two_factor_enabled: true,
          phone: phoneNumber
        }
      });

      // Delete OTP record
      await tx.phoneOtp.delete({
        where: { id: otpRecord.id }
      });

      // Log successful 2FA setup
      await createAuditLog({
        user_id,
        action: 'TWO_FACTOR_ENABLED',
        entity: 'user',
        entity_id: user_id,
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    });

    res.json({ message: 'Two-factor authentication enabled successfully' });
  } catch (error: any) {
    logger.error('Verify 2FA error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Disable Two-Factor Authentication
 */
export const disableTwoFactor = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user!.id;
    const { password } = req.body;

    // Verify password before disabling 2FA
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user || !user.password_hash) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user_id },
        data: { two_factor_enabled: false }
      });

      // Log 2FA disable
      await createAuditLog({
        user_id,
        action: 'TWO_FACTOR_DISABLED',
        entity: 'user',
        entity_id: user_id,
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    });

    res.json({ message: 'Two-factor authentication disabled' });
  } catch (error: any) {
    logger.error('Disable 2FA error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Request Account Deletion
 */
export const requestAccountDeletion = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user!.id;
    const { password } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user || !user.password_hash) {
      return res.status(400).json({ message: 'Invalid request' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    // Generate deletion token
    const deletionToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.accountDeletion.create({
      data: {
        user_id,
        token: deletionToken,
        expires_at: expiresAt
      }
    });

    // Log deletion request
    await createAuditLog({
      user_id,
      action: 'ACCOUNT_DELETION_REQUEST',
      entity: 'user',
      entity_id: user_id,
      ip_address: req.ip || 'unknown',
      user_agent: req.get('User-Agent') || 'unknown'
    });

    // In production: Send email with deletion link
    logger.info(`Account deletion token for user ${user_id}: ${deletionToken}`);

    res.json({ 
      message: 'Account deletion request received. Check your email for confirmation link.',
      token: deletionToken // Only for development
    });
  } catch (error: any) {
    logger.error('Request account deletion error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Confirm Account Deletion
 */
export const confirmAccountDeletion = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    const deletionRecord = await prisma.accountDeletion.findFirst({
      where: {
        token,
        expires_at: { gt: new Date() }
      },
      include: {
        user: true
      }
    });

    if (!deletionRecord) {
      return res.status(400).json({ message: 'Invalid or expired deletion token' });
    }

    const user_id = deletionRecord.user_id;

    // Soft delete user account (mark as deleted)
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user_id },
        data: { 
          email: `deleted_${Date.now()}_${deletionRecord.user.email}`,
          phone: null
        }
      });

      // Delete deletion token
      await tx.accountDeletion.delete({
        where: { id: deletionRecord.id }
      });

      // Log account deletion
      await createAuditLog({
        user_id,
        action: 'ACCOUNT_DELETED',
        entity: 'user',
        entity_id: user_id,
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    });

    res.json({ message: 'Account deleted successfully' });
  } catch (error: any) {
    logger.error('Confirm account deletion error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get Security Settings
 */
export const getSecuritySettings = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: user_id },
      select: {
        id: true,
        email: true,
        phone: true,
        two_factor_enabled: true,
        created_at: true,
        last_login: true
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get recent security events
    const recentEvents = await prisma.auditLog.findMany({
      where: { 
        user_id,
        action: { startsWith: 'SECURITY_' }
      },
      orderBy: { created_at: 'desc' },
      take: 10,
      select: {
        action: true,
        created_at: true,
        ip_address: true
      }
    });

    res.json({
      user,
      recentEvents,
      securityScore: calculateSecurityScore(user, recentEvents)
    });
  } catch (error: any) {
    logger.error('Get security settings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Calculate Security Score
 */
function calculateSecurityScore(user: any, recentEvents: any[]): number {
  let score = 50; // Base score

  // 2FA enabled
  if (user.two_factor_enabled) score += 25;

  // Phone verified
  if (user.phone) score += 15;

  // No recent security events
  if (recentEvents.length === 0) score += 10;

  return Math.min(100, score);
}

/**
 * Update Security Settings
 */
export const updateSecuritySettings = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user!.id;
    const { currentPassword, newPassword, email } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // If changing password, verify current password
    if (newPassword) {
      if (!currentPassword || !user.password_hash) {
        return res.status(400).json({ message: 'Current password required' });
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Invalid current password' });
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, 12);
      
      await prisma.user.update({
        where: { id: user_id },
        data: { password_hash: hashedNewPassword }
      });

      await createAuditLog({
        user_id,
        action: 'PASSWORD_CHANGED',
        entity: 'user',
        entity_id: user_id,
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    }

    // If changing email
    if (email && email !== user.email) {
      // In production: Send verification email
      await prisma.user.update({
        where: { id: user_id },
        data: { email }
      });

      await createAuditLog({
        user_id,
        action: 'EMAIL_CHANGED',
        entity: 'user',
        entity_id: user_id,
        old_values: { email: user.email },
        new_values: { email },
        ip_address: req.ip || 'unknown',
        user_agent: req.get('User-Agent') || 'unknown'
      });
    }

    res.json({ message: 'Security settings updated successfully' });
  } catch (error: any) {
    logger.error('Update security settings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
