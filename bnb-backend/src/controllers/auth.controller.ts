import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import { prisma } from '../services/prisma.service.js';
import authService from '../services/auth.service.js';

/**
 * Register a new user
 */
export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await authService.register(email, password, name);

    res.status(201).json({
      message: 'User registered successfully',
      user: result.user,
      token: result.accessToken,
      refreshToken: result.refreshToken,
      accessToken: result.accessToken
    });
  } catch (error: any) {
    logger.error('Signup error:', error);

    if (error.message === 'User already exists') {
      return res.status(409).json({ message: error.message });
    }

    res.status(500).json({ message: error.message || 'Registration failed' });
  }
};

/**
 * Login a user
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await authService.signIn(email, password);

    res.json({
      message: 'Login successful',
      user: result.user,
      token: result.accessToken,
      refreshToken: result.refreshToken,
      accessToken: result.accessToken
    });
  } catch (error: any) {
    logger.error('Login error:', error);

    if (error.message === 'Invalid email or password') {
      return res.status(401).json({ message: error.message });
    }

    res.status(500).json({ message: error.message || 'Login failed' });
  }
};

/**
 * Refresh access token
 */
export const refreshSession = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    const tokens = await authService.refreshAccessToken(refreshToken);

    res.json({
      message: 'Token refreshed successfully',
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      accessToken: tokens.accessToken
    });
  } catch (error: any) {
    logger.error('Token refresh error:', error);
    res.status(401).json({ message: error.message || 'Invalid refresh token' });
  }
};

// Deprecated endpoints placeholders
export const deprecatedJwtAuth = async (_req: Request, res: Response) => {
  res.status(410).json({
    message:
      'This endpoint has moved to JWT Auth with Prisma. Use the new auth endpoints for login, signup, and password reset.',
  });
};

export const googleLogin = deprecatedJwtAuth;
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
        updatedAt: new Date()
      }
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: 'IDENTITY_VERIFICATION_SUBMITTED',
        details: { id_type, status: 'pending_review' } as any,
        ipAddress: req.ip || 'unknown'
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
