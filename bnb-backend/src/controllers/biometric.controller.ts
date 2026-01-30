import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateAccessToken } from '../utils/jwt';
import logger from '../utils/logger';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/db';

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

    const token = generateAccessToken({ id: user.id, role: user.role, email: user.email });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error: any) {
    logger.error(`Biometric Login Error: ${error.message}`);
    res.status(500).json({ message: 'Internal server error' });
  }
};
