import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import logger from '../utils/logger.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import prisma from '../config/db.js';

/**
 * Enroll Biometrics (Link device token to user account)
 */
export const enrollBiometrics = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { biometricToken } = req.body;

    if (!userId || !biometricToken) {
      return res.status(400).json({ message: 'User ID and Biometric Token are required' });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { biometric_token: biometricToken }
    });

    res.json({ success: true, message: 'Biometrics enrolled successfully' });
  } catch (error: any) {
    logger.error(`Biometric Enrollment Error: ${error.message}`);
    res.status(500).json({ message: 'Failed to enroll biometrics' });
  }
};

/**
 * Biometric Login
 */
export const loginBiometrics = async (req: Request, res: Response) => {
  try {
    const { email, biometricToken } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        email,
        biometric_token: biometricToken
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Biometric verification failed' });
    }

    const accessToken = generateAccessToken({ id: user.id, role: user.role, email: user.email || undefined });
    const refreshToken = generateRefreshToken({ id: user.id });

    // Store refresh token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        user_id: user.id,
        device_info: req.headers['user-agent'],
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });

    // Set refresh token cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        profile_picture_url: user.profile_picture_url,
        business_name: user.business_name
      }
    });
  } catch (error: any) {
    logger.error(`Biometric Login Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};
