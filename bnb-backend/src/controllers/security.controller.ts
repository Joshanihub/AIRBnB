import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import logger from '../utils/logger';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

/**
 * Forgot Password - Send Reset Token
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Don't reveal account existence for security
      return res.json({ message: 'If an account exists, a reset link has been sent.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins

    await prisma.passwordReset.create({
      data: {
        user_id: user.id,
        token,
        expires_at: expiresAt,
      }
    });

    // In production: Send real email here
    logger.info(`Password Reset Token for ${email}: ${token}`);

    res.json({ message: 'If an account exists, a reset link has been sent.' });
  } catch (error: any) {
    logger.error(`Forgot Password Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Reset Password with Token
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    const resetRecord = await prisma.passwordReset.findFirst({
      where: {
        token,
        expires_at: { gt: new Date() }
      }
    });

    if (!resetRecord) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.user_id },
        data: { password_hash: passwordHash }
      }),
      prisma.passwordReset.deleteMany({
        where: { user_id: resetRecord.user_id }
      })
    ]);

    res.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    logger.error(`Reset Password Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Account Deletion Flow
 */
export const requestAccountDeletion = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await prisma.accountDeletion.create({
      data: {
        user_id: userId,
        token,
        expires_at: expiresAt
      }
    });

    // In production: Send confirmation link to email/phone
    logger.info(`Account Deletion Token for User ${userId}: ${token}`);

    res.json({ message: 'Confirmation link sent to your registered contact method.' });
  } catch (error: any) {
    logger.error(`Account Deletion Request Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const confirmAccountDeletion = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    const deletionRecord = await prisma.accountDeletion.findFirst({
      where: {
        token,
        expires_at: { gt: new Date() }
      }
    });

    if (!deletionRecord) {
      return res.status(400).json({ message: 'Invalid or expired deletion token' });
    }

    // Permanent Deletion (cascade handled by Prisma/Postgres)
    await prisma.user.delete({
      where: { id: deletionRecord.user_id }
    });

    res.json({ message: 'Your account has been permanently deleted.' });
  } catch (error: any) {
    logger.error(`Confirm Deletion Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};
