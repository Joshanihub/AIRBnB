import { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import logger from '../utils/logger.js';
import { prisma } from '../services/prisma.service.js';
import authService from '../services/auth.service.js';
import { Role } from '../generated/prisma/index.js';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/v1/oauth/callback';

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);

/**
 * Google OAuth Sign-In
 * Handles Google OAuth token exchange and user creation/login
 */
export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { idToken, accessToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ 
        success: false,
        message: 'Google ID token is required',
        code: 'MISSING_TOKEN'
      });
    }

    // Verify the Google ID token
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: GOOGLE_CLIENT_ID,
      });
    } catch (error: any) {
      logger.error('Google token verification failed:', error);
      return res.status(401).json({
        success: false,
        message: 'Invalid Google token',
        code: 'INVALID_TOKEN'
      });
    }

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(400).json({
        success: false,
        message: 'Invalid token payload',
        code: 'INVALID_PAYLOAD'
      });
    }

    const { email, name, picture, sub: googleId } = payload;

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    // Create new user if doesn't exist
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          avatar: picture,
          role: Role.CLIENT,
          emailVerified: true, // Email is verified by Google
          // Note: No password for OAuth users
        },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          role: true,
          isActive: true,
          emailVerified: true,
          createdAt: true,
        },
      });

      logger.info(`New user created via Google OAuth: ${email}`);
    } else {
      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Generate JWT tokens
    const tokens = authService.generateTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      success: true,
      message: 'Google authentication successful',
      user,
      token: tokens.accessToken,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error: any) {
    logger.error('Google OAuth error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Google authentication failed',
      code: 'OAUTH_ERROR'
    });
  }
};

/**
 * OAuth Callback Handler
 * Generic callback endpoint for OAuth flows
 * Can be extended to handle multiple providers
 */
export const oauthCallback = async (req: Request, res: Response) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      logger.error('OAuth callback error:', error);
      return res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=${error}`);
    }

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Authorization code is required',
        code: 'MISSING_CODE'
      });
    }

    // In a full implementation, you would:
    // 1. Exchange code for tokens with the OAuth provider
    // 2. Verify the tokens
    // 3. Create/login the user
    // 4. Redirect to frontend with tokens

    // For now, redirect to frontend for client-side OAuth handling
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?code=${code}&state=${state || ''}`);
  } catch (error: any) {
    logger.error('OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/auth/error?error=callback_failed`);
  }
};
