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
    let user = await prisma.users.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true,
        is_active: true,
        email_verified: true,
        created_at: true,
      },
    });

    // Create new user if doesn't exist
    if (!user) {
      user = await prisma.users.create({
        data: {
          id: crypto.randomUUID(),
          email,
          name: name || email.split('@')[0],
          avatar: picture,
          role: Role.CLIENT,
          email_verified: true, // Email is verified by Google
          created_at: new Date(),
          updated_at: new Date(),
          // Note: No password for OAuth users
        },
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          role: true,
          is_active: true,
          email_verified: true,
          created_at: true,
        },
      });

      logger.info(`New user created via Google OAuth: ${email}`);
    } else {
      // Update last login
      await prisma.users.update({
        where: { id: user.id },
        data: { last_login_at: new Date() },
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated',
        code: 'ACCOUNT_DEACTIVATED'
      });
    }

    // Generate JWT tokens with session
    const userAgent = req.get('user-agent') || 'unknown';
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';

    const tokens = await authService.generateTokensWithSession(
      { user_id: user.id, email: user.email, role: user.role },
      userAgent,
      ipAddress
    );

    // Determine client type
    const explicitClientType = req.body.client_type || req.query.client_type;
    const platform = req.get('x-platform');

    const isMobileClient =
      explicitClientType === 'mobile' ||
      platform === 'mobile' ||
      platform === 'ios' ||
      platform === 'android' ||
      userAgent.toLowerCase().includes('react-native');

    const isProduction = process.env.NODE_ENV === 'production';

    // Always set HttpOnly cookie for ALL clients
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax', // Required for OAuth redirect flows
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    // Build response - web clients NEVER receive refreshToken in JSON
    const response: any = {
      success: true,
      message: 'Google authentication successful',
      user,
      accessToken: tokens.accessToken,
      token: tokens.accessToken, // Legacy compatibility
    };

    // ONLY native mobile clients receive refreshToken in response body
    if (isMobileClient) {
      response.refreshToken = tokens.refreshToken;
    }

    res.json(response);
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
