import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import { prisma } from '../services/prisma.service.js';

export const deprecatedJwtAuth = async (_req: Request, res: Response) => {
  res.status(410).json({
    message:
      'This endpoint has moved to JWT Auth with Prisma. Use the new auth endpoints for login, signup, and password reset.',
  });
};

export const signup = deprecatedJwtAuth;
export const login = deprecatedJwtAuth;
export const googleLogin = deprecatedJwtAuth;
export const refreshSession = deprecatedJwtAuth;
export const requestOtp = deprecatedJwtAuth;
export const verifyOtp = deprecatedJwtAuth;
export const forgotPassword = deprecatedJwtAuth;
export const resetPassword = deprecatedJwtAuth;

export const logout = async (_req: Request, res: Response) => {
  res.json({ message: 'Logout successful. Clear your JWT token on the client.' });
};

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!(req as any).user?.id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const user = await prisma.user.findUnique({
      where: { id: (req as any).user.id }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error: any) {
    logger.error('Get profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const allowedFields = [
      'name',
      'phone',
      'profilePictureUrl',
      'preferredLanguage',
      'preferredCurrency',
      'businessName',
      'businessPhone',
      'bankAccountNumber',
      'payoutPreference',
    ];

    const updateData: any = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...updateData,
        updatedAt: new Date()
      }
    });

    res.json({ user });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const submitIdentityVerification = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const { id_type, id_front_url, id_back_url, selfie_url } = req.body;
    if (!id_type || !id_front_url || !selfie_url) {
      return res.status(400).json({ message: 'ID type, front image, and selfie are required.' });
    }

    const verificationData = {
      id_type,
      id_front_url,
      id_back_url: id_back_url || null,
      selfie_url,
      submitted_at: new Date().toISOString(),
      status: 'pending_review',
    };

    await prisma.user.update({
      where: { id: userId },
      data: {
        verificationData: verificationData as any,
        identityDocType: id_type,
        updatedAt: new Date()
      }
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: 'IDENTITY_VERIFICATION_SUBMITTED',
        entity: 'USER',
        entityId: userId,
        newValues: { id_type, status: 'pending_review' } as any,
        ipAddress: req.ip || 'unknown',
        userAgent: req.get('User-Agent')
      }
    });

    res.json({
      message: 'Identity verification submitted. Review takes 1-3 business days.',
      verification_status: 'pending_review',
    });
  } catch (error: any) {
    logger.error('Submit identity verification error:', error);
    res.status(500).json({ message: 'Failed to submit identity verification.' });
  }
};
