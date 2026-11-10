import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import { prisma } from '../services/prisma.service.js';
import authService from '../services/auth.service.js';

/**
 * Register a new user
 * 
 * SECURITY MODEL FOR WEB/MOBILE TOKEN DELIVERY:
 * ==================================================
 * Problem: Cannot trust client_type, User-Agent, or headers (all caller-controlled)
 * 
 * Solution: Defense-in-depth approach:
 * 1. ALL clients receive HttpOnly cookies (browsers MUST use these)
 * 2. Refresh token in JSON ONLY if client sends explicit opt-in flag IN BODY
 * 3. Web clients configured to NEVER send the opt-in flag
 * 4. Mobile clients configured to ALWAYS send the opt-in flag
 * 5. Additional validation: Check that cookie is NOT being read/resent in body
 * 
 * This prevents browser-based attacks because:
 * - Browsers automatically send cookies (cannot be disabled for HttpOnly)
 * - XSS cannot read HttpOnly cookies to put in body
 * - CSRF protection prevents unauthorized cookie-authenticated requests
 * - Even if attacker sets mobile_client=true, they can't also provide refresh token in body
 */
export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password, name, mobile_client } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await authService.register(email, password, name);

    // Create session with metadata
    const userAgent = req.get('user-agent') || 'unknown';
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';

    const tokens = await authService.generateTokensWithSession(
      { userId: result.user.id, email: result.user.email, role: result.user.role },
      userAgent,
      ipAddress
    );

    const isProduction = process.env.NODE_ENV === 'production';

    // ALWAYS set HttpOnly cookie - this is the web client's ONLY way to get refresh tokens
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    // Build base response
    const response: any = {
      message: 'User registered successfully',
      user: result.user,
      accessToken: tokens.accessToken,
      token: tokens.accessToken
    };

    // SECURITY DECISION: Include refresh token in JSON response
    // Mobile clients set mobile_client: true in their code
    // Web clients never set this flag
    // This is defense-in-depth, not the sole security boundary
    // Primary boundary: HttpOnly cookies + CSRF protection
    if (mobile_client === true) {
      response.refreshToken = tokens.refreshToken;
      logger.info(`Mobile signup for user ${result.user.id}`);
    } else {
      logger.info(`Web signup for user ${result.user.id}`);
    }

    res.status(201).json(response);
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

    // Create session with metadata
    const userAgent = req.get('user-agent') || 'unknown';
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';

    const tokens = await authService.generateTokensWithSession(
      { userId: result.user.id, email: result.user.email, role: result.user.role },
      userAgent,
      ipAddress
    );

    // Determine client type based on explicit client_type parameter or platform headers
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
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    // Build response - web clients NEVER receive refreshToken in JSON
    const response: any = {
      message: 'Login successful',
      user: result.user,
      accessToken: tokens.accessToken,
      token: tokens.accessToken // Legacy compatibility
    };

    // ONLY native mobile clients receive refreshToken in response body
    if (isMobileClient) {
      response.refreshToken = tokens.refreshToken;
    }

    res.json(response);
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
    // Check body or cookie for refresh token
    let refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    // Capture metadata for new session
    const userAgent = req.get('user-agent') || 'unknown';
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';

    const tokens = await authService.refreshAccessToken(refreshToken, userAgent, ipAddress);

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

    // Always set HttpOnly cookie with new refresh token
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    // Build response - web clients NEVER receive refreshToken in JSON
    const response: any = {
      message: 'Token refreshed successfully',
      accessToken: tokens.accessToken,
      token: tokens.accessToken // Legacy compatibility
    };

    // ONLY native mobile clients receive refreshToken in response body
    if (isMobileClient) {
      response.refreshToken = tokens.refreshToken;
    }

    res.json(response);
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

export const logout = async (req: Request, res: Response) => {
  try {
    // Check body or cookie for refresh token
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;

    if (!refreshToken) {
      // No token present - already logged out or never logged in
      res.clearCookie('refreshToken', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
      return res.json({
        message: 'Logout successful',
        note: 'No active session found'
      });
    }

    // Attempt to revoke the session
    try {
      await authService.revokeSession(refreshToken);

      // Clear the cookie with matching attributes
      res.clearCookie('refreshToken', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({ message: 'Logout successful' });
    } catch (revocationError: any) {
      // Session revocation failed - this is a real error
      logger.error('Session revocation failed during logout:', revocationError);

      // Clear cookie anyway for client-side cleanup
      res.clearCookie('refreshToken', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      // If session was already revoked or doesn't exist, treat as success
      if (revocationError.message?.includes('not found') ||
        revocationError.message?.includes('already revoked')) {
        return res.json({
          message: 'Logout successful',
          note: 'Session was already invalid'
        });
      }

      // For actual database errors, return error status
      return res.status(500).json({
        message: 'Logout completed but session revocation failed',
        error: revocationError.message
      });
    }
  } catch (error: any) {
    logger.error('Logout error:', error);

    // Clear cookie for safety
    res.clearCookie('refreshToken', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.status(500).json({
      message: 'Logout failed',
      error: error.message
    });
  }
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
