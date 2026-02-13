/**
 * Admin Authentication Controller
 * Handles secure admin login with IP allowlist and 2FA enforcement
 */

import { Request, Response } from 'express';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import { PrismaClient, Role } from '@prisma/client';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

// Admin configuration from environment
const ADMIN_CONFIG = {
  IP_ALLOWLIST: process.env.ADMIN_IP_ALLOWLIST?.split(',').map(ip => ip.trim()) || [],
  ADMIN_LOGIN_ENABLED: process.env.ADMIN_LOGIN_ENABLED === 'true',
  REQUIRE_2FA: process.env.ADMIN_REQUIRE_2FA !== 'false',
  SESSION_TIMEOUT: parseInt(process.env.ADMIN_SESSION_TIMEOUT || '30') * 60 * 1000, // Convert to milliseconds
  MAX_LOGIN_ATTEMPTS: 5,
  BLOCK_DURATION: 5 * 60 * 1000 // 5 minutes
};

// Track login attempts and blocks
const loginAttempts = new Map<string, { count: number; blockedUntil?: number }>();

/**
 * Check if IP address is in allowlist
 */
function isIpAllowed(ip: string): boolean {
  if (ADMIN_CONFIG.IP_ALLOWLIST.length === 0) {
    return true; // No allowlist restriction in development
  }
  return ADMIN_CONFIG.IP_ALLOWLIST.includes(ip);
}

/**
 * Check if user is currently blocked
 */
function isUserBlocked(identifier: string): boolean {
  const attempts = loginAttempts.get(identifier);
  if (!attempts) return false;
  
  if (attempts.blockedUntil && attempts.blockedUntil > Date.now()) {
    return true;
  }
  
  // Reset block if expired
  if (attempts.blockedUntil && attempts.blockedUntil <= Date.now()) {
    loginAttempts.set(identifier, { count: 0 });
  }
  
  return false;
}

/**
 * Record failed login attempt
 */
function recordFailedAttempt(identifier: string): void {
  const attempts = loginAttempts.get(identifier) || { count: 0 };
  attempts.count += 1;
  
  if (attempts.count >= ADMIN_CONFIG.MAX_LOGIN_ATTEMPTS) {
    attempts.blockedUntil = Date.now() + ADMIN_CONFIG.BLOCK_DURATION;
    logger.warn(`Admin login blocked for ${identifier}`, {
      attempts: attempts.count,
      blockedUntil: new Date(attempts.blockedUntil)
    });
  }
  
  loginAttempts.set(identifier, attempts);
}

/**
 * Clear successful login attempts
 */
function clearLoginAttempts(identifier: string): void {
  loginAttempts.delete(identifier);
}

/**
 * Get client IP address
 */
function getClientIP(req: Request): string {
  return (req as any).ip || 
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress || 
         (req as any).headers['x-forwarded-for']?.split(',')[0]?.trim() || 
         'unknown';
}

/**
 * Check IP allowlist endpoint
 */
export const checkIPAllowlist = async (req: Request, res: Response) => {
  try {
    const clientIP = getClientIP(req);
    const allowed = isIpAllowed(clientIP);
    
    res.json({
      allowed,
      clientIP,
      allowedIPs: ADMIN_CONFIG.IP_ALLOWLIST,
      message: allowed ? 'IP allowed' : 'IP not in allowlist'
    });
  } catch (error) {
    logger.error('IP check failed:', error);
    res.status(500).json({ error: 'IP check failed' });
  }
};

/**
 * Admin login endpoint
 */
export const adminLogin = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const clientIP = getClientIP(req);
  const userAgent = req.get('User-Agent');

  try {
    // Check if admin login is enabled
    if (!ADMIN_CONFIG.ADMIN_LOGIN_ENABLED) {
      // await logAdminAttempt(email, clientIP, userAgent, false, 'Admin login disabled');
      return res.status(403).json({ error: 'Admin access is currently disabled' });
    }

    // Check IP allowlist
    if (!isIpAllowed(clientIP)) {
      // await logAdminAttempt(email, clientIP, userAgent, false, 'IP not in allowlist');
      return res.status(403).json({ 
        error: 'Access denied from this IP address',
        allowedIPs: ADMIN_CONFIG.IP_ALLOWLIST
      });
    }

    // Check if blocked (bypass in development)
    if (process.env.NODE_ENV !== 'production' && isUserBlocked(email)) {
      // In development, clear the block after 30 seconds instead of waiting 5 minutes
      const attempts = loginAttempts.get(email);
      if (attempts && attempts.blockedUntil) {
        const timeElapsed = Date.now() - (attempts.blockedUntil - ADMIN_CONFIG.BLOCK_DURATION);
        if (timeElapsed > 30000) { // 30 seconds
          clearLoginAttempts(email);
        } else {
          const blockTimeRemaining = Math.ceil((attempts.blockedUntil! - Date.now()) / 1000);
          return res.status(429).json({ 
            error: 'Too many failed attempts. Try again later.',
            retryAfter: blockTimeRemaining
          });
        }
      }
    } else if (isUserBlocked(email)) {
      const attempts = loginAttempts.get(email);
      const blockTimeRemaining = Math.ceil((attempts?.blockedUntil! - Date.now()) / 1000);
      return res.status(429).json({ 
        error: 'Too many failed attempts. Try again later.',
        retryAfter: blockTimeRemaining
      });
    }

    // Find admin user
    const user = await prisma.user.findUnique({
      where: { email: email?.toLowerCase() },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        is_active: true,
        two_factor_enabled: true
      }
    });

    if (!user) {
      recordFailedAttempt(email);
      // await logAdminAttempt(email, clientIP, userAgent, false, 'User not found');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.role !== Role.SUPER_ADMIN) {
      recordFailedAttempt(email);
      // await logAdminAttempt(email, clientIP, userAgent, false, 'Not a Super Admin');
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (!user.is_active) {
      recordFailedAttempt(email);
      // await logAdminAttempt(email, clientIP, userAgent, false, 'Account inactive');
      return res.status(403).json({ error: 'Account is inactive' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash || '');
    if (!isValidPassword) {
      recordFailedAttempt(email);
      // await logAdminAttempt(email, clientIP, userAgent, false, 'Invalid password');
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check 2FA requirement
    if (ADMIN_CONFIG.REQUIRE_2FA && user.two_factor_enabled) {
      // Generate temporary token for 2FA verification
      const tempToken = jwt.sign(
        {
          userId: user?.id || 0,
          email: user?.email || '',
          purpose: 'admin_2fa',
          timestamp: Date.now()
        },
        process.env.JWT_SECRET!,
        { expiresIn: '5m' } as jwt.SignOptions
      );

      // await logAdminAttempt(email, clientIP, userAgent, false, '2FA required');
      
      return res.json({
        requires2FA: true,
        tempToken,
        message: '2FA verification required'
      });
    }

    // Generate admin session token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        purpose: 'admin_session',
        timestamp: Date.now()
      },
      process.env.JWT_SECRET!,
      { expiresIn: Math.floor(ADMIN_CONFIG.SESSION_TIMEOUT / 1000) }
    );

    // Clear login attempts on success
    clearLoginAttempts(email);

    // Log successful login
    // await logAdminAttempt(email, clientIP, userAgent, true);

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      },
      message: 'Admin access granted'
    });

  } catch (error) {
    logger.error('Admin login failed:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * Verify 2FA code endpoint
 */
export const verify2FA = async (req: Request, res: Response) => {
  const { tempToken, totpCode } = req.body;

  try {
    // Verify temp token
    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET!) as any;
    if (decoded.purpose !== 'admin_2fa') {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const userId = decoded.userId;

    // Get user's 2FA secret
    const user2FASecret = await prisma.user2FASecret.findUnique({
      where: { user_id: userId }
    });

    if (!user2FASecret) {
      return res.status(400).json({ error: '2FA not set up for this user' });
    }

    // Verify TOTP code
    const isValid = speakeasy.totp.verify({
      secret: user2FASecret.secret,
      encoding: 'base32',
      token: totpCode,
      window: 2 // Allow 2 time windows (30 seconds each)
    });

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid 2FA code' });
    }

    // Generate final admin session token
    const token = jwt.sign(
      {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        purpose: 'admin_session',
        timestamp: Date.now()
      },
      process.env.JWT_SECRET!,
      { expiresIn: Math.floor(ADMIN_CONFIG.SESSION_TIMEOUT / 1000) }
    );

    // Clear login attempts on success
    clearLoginAttempts(decoded.email);

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: decoded.userId,
          email: decoded.email,
          role: decoded.role
        }
      },
      message: '2FA verification successful'
    });

  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: '2FA session expired' });
    }
    logger.error('2FA verification failed:', error);
    res.status(500).json({ error: '2FA verification failed' });
  }
};

/**
 * Verify admin token (without requiring authentication)
 */
export const verifyAdminToken = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Check if token is for admin session
    if (decoded.purpose !== 'admin_session') {
      return res.status(401).json({ error: 'Invalid token type' });
    }

    // Verify user still exists and is super admin
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        is_active: true
      }
    });

    if (!user || user.role !== Role.SUPER_ADMIN || !user.is_active) {
      return res.status(401).json({ error: 'User not authorized' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: 'Token expired' });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    logger.error('Token verification failed:', error);
    res.status(500).json({ error: 'Token verification failed' });
  }
};

/**
 * Setup 2FA for admin
 */
export const setup2FA = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user already has 2FA set up
    const existingSecret = await prisma.user2FASecret.findUnique({
      where: { user_id: userId }
    });

    if (existingSecret) {
      return res.status(400).json({ error: '2FA already set up for this user' });
    }

    // Generate new secret
    const secret = speakeasy.generateSecret({
      name: `BNB Admin (${(req as any).user?.email})`,
      issuer: 'BNB SaaS'
    });

    // Generate backup codes (10 codes)
    const backupCodes: string[] = [];
    for (let i = 0; i < 10; i++) {
      backupCodes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
    }

    // Save to database
    await prisma.user2FASecret.create({
      data: {
        user_id: userId,
        secret: secret.base32,
        backup_codes: backupCodes
      }
    });

    // Generate QR code
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url!);

    res.json({
      success: true,
      data: {
        secret: secret.base32,
        qrCodeUrl,
        backupCodes
      },
      message: '2FA setup initiated. Scan QR code with authenticator app.'
    });

  } catch (error) {
    logger.error('2FA setup failed:', error);
    res.status(500).json({ error: '2FA setup failed' });
  }
};

/**
 * Verify and enable 2FA
 */
export const enable2FA = async (req: Request, res: Response) => {
  const { totpCode } = req.body;

  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user's 2FA secret
    const user2FASecret = await prisma.user2FASecret.findUnique({
      where: { user_id: userId }
    });

    if (!user2FASecret) {
      return res.status(400).json({ error: '2FA not set up for this user' });
    }

    // Verify TOTP code
    const isValid = speakeasy.totp.verify({
      secret: user2FASecret.secret,
      encoding: 'base32',
      token: totpCode,
      window: 2
    });

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid 2FA code' });
    }

    // Enable 2FA for user
    await prisma.user.update({
      where: { id: userId },
      data: { two_factor_enabled: true }
    });

    res.json({
      success: true,
      message: '2FA has been enabled successfully'
    });

  } catch (error) {
    logger.error('2FA enable failed:', error);
    res.status(500).json({ error: '2FA enable failed' });
  }
};

/**
 * Log admin login attempt for security auditing
 */
async function logAdminAttempt(
  email: string, 
  ip: string, 
  userAgent: string | undefined, 
  success: boolean, 
  failureReason?: string
): Promise<void> {
  try {
    // Temporarily disable logging to fix login issue
    // TODO: Fix prisma.auditLog access issue
    logger.info(`Admin login attempt: ${email} - ${success ? 'SUCCESS' : 'FAILURE'} - ${failureReason || ''}`);
  } catch (error) {
    logger.error('Failed to log admin attempt:', error);
  }
}

/**
 * Admin logout endpoint
 */
export const adminLogout = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      // Add token to blacklist (implement token blacklist if needed)
      logger.info('Admin logout', { token: token.substring(0, 10) + '...' });
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Admin logout failed:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
};
