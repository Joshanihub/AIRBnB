import { Request, Response } from 'express';
import { PrismaClient, OtpType } from '@prisma/client';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import logger from '../utils/logger';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';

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
    await prisma.otp.upsert({
      where: { identifier_type: { identifier: email, type: OtpType.password_reset } },
      update: { otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) },
      create: { identifier: email, type: OtpType.password_reset, otp: otpValue, expires_at: new Date(Date.now() + 5 * 60 * 1000) }
    });

    // In production: Send real email here
    logger.info(`Password Reset OTP for ${email}: ${otpValue}`);

    res.json({ message: 'If an account exists, an OTP has been sent.' });
  } catch (error: any) {
    logger.error(`Forgot Password Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Reset Password with OTP
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    const otpRecord = await prisma.otp.findUnique({
      where: { identifier_type: { identifier: email, type: OtpType.password_reset } }
    });

    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expires_at < new Date()) {
      return res.status(401).json({ message: 'Invalid or expired OTP' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { password_hash: passwordHash }
      }),
      prisma.otp.delete({ where: { identifier_type: { identifier: email, type: OtpType.password_reset } } })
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
