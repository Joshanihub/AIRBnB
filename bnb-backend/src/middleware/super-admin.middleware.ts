import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './rbac.middleware.js';
import { PrismaClient, Role } from '@prisma/client';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

// Configuration from environment variables
const ADMIN_CONFIG = {
  // IP allowlist for admin access (comma-separated)
  IP_ALLOWLIST: process.env.ADMIN_IP_ALLOWLIST?.split(',').map(ip => ip.trim()) || [],
  // Enable admin login (should be explicitly set to 'true' in production)
  ADMIN_LOGIN_ENABLED: process.env.ADMIN_LOGIN_ENABLED === 'true',
  // Require 2FA for admin access
  REQUIRE_2FA: process.env.ADMIN_REQUIRE_2FA !== 'false', // Default to true
  // Session timeout in minutes
  SESSION_TIMEOUT: parseInt(process.env.ADMIN_SESSION_TIMEOUT || '30')
};

/**
 * Check if IP address is in allowlist
 */
function isIpAllowed(ip: string): boolean {
  // Skip IP check if allowlist is empty (development mode)
  if (ADMIN_CONFIG.IP_ALLOWLIST.length === 0) {
    return true;
  }

  return ADMIN_CONFIG.IP_ALLOWLIST.includes(ip);
}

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
    await prisma.adminLoginAttempt.create({
      data: {
        email,
        ipAddress: ip,
        userAgent,
        success,
        failureReason
      }
    });
  } catch (error) {
    logger.error('Failed to log admin attempt:', error);
  }
}

/**
 * Check if user has 2FA enabled and verified
 */
async function check2FAStatus(userId: number): Promise<boolean> {
  if (!ADMIN_CONFIG.REQUIRE_2FA) {
    return true;
  }

  const user2FA = await prisma.user2FASecret.findUnique({
    where: { userId }
  });

  return user2FA?.isEnabled || false;
}

// Enhanced Super Admin authentication middleware
export const requireSuperAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if admin login is enabled
    if (!ADMIN_CONFIG.ADMIN_LOGIN_ENABLED) {
      await logAdminAttempt(
        'unknown',
        req.ip || 'unknown',
        req.get('User-Agent'),
        false,
        'Admin login disabled'
      );
      return res.status(403).json({ message: 'Admin access is currently disabled' });
    }

    // Get client IP address
    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    
    // Check IP allowlist
    if (!isIpAllowed(clientIp)) {
      await logAdminAttempt(
        req.user?.email || 'unknown',
        clientIp,
        req.get('User-Agent'),
        false,
        'IP not in allowlist'
      );
      
      return res.status(403).json({ 
        error: 'Access denied from this IP address' 
      });
    }

    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (req.user.role !== Role.SUPER_ADMIN) {
      // Log unauthorized access attempt
      await logAdminAttempt(
        req.user.email || 'unknown',
        clientIp,
        req.get('User-Agent'),
        false,
        'Insufficient role'
      );

      await prisma.auditLog.create({
        data: {
          user_id: req.user.id,
          action: 'UNAUTHORIZED_ADMIN_ACCESS',
          entity: 'SUPER_ADMIN_ENDPOINT',
          new_values: { attempted_role: req.user.role, path: req.path },
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });
      
      return res.status(403).json({ message: 'Super Admin access required' });
    }

    // Check 2FA status
    const hasValid2FA = await check2FAStatus(req.user.id);
    if (!hasValid2FA) {
      await logAdminAttempt(
        req.user.email || 'unknown',
        clientIp,
        req.get('User-Agent'),
        false,
        '2FA required but not enabled'
      );

      return res.status(403).json({ 
        error: 'Two-factor authentication required',
        require2FA: true
      });
    }

    // Additional check: Ensure Super Admin doesn't have host attributes
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { host_approved: true, business_name: true, Room: { select: { id: true }, take: 1 } }
    });

    if (user?.host_approved !== null || user?.business_name || user?.Room.length > 0) {
      logger.error('Security violation: Super Admin with host attributes detected', { userId: req.user.id });
      
      await logAdminAttempt(
        req.user.email || 'unknown',
        clientIp,
        req.get('User-Agent'),
        false,
        'Super Admin with host attributes'
      );

      return res.status(403).json({ message: 'Account configuration error. Contact support.' });
    }

    // Log successful access
    await logAdminAttempt(
      req.user.email || 'unknown',
      clientIp,
      req.get('User-Agent'),
      true
    );

    logger.info('Admin access granted', {
      userId: req.user.id,
      email: req.user.email,
      ip: clientIp
    });

    next();
  } catch (error) {
    logger.error('Super Admin authentication failed:', error);
    
    // Log failed attempt
    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    await logAdminAttempt(
      req.user?.email || 'unknown',
      clientIp,
      req.get('User-Agent'),
      false,
      'Authentication error'
    );

    res.status(401).json({ 
      error: 'Authentication failed' 
    });
  }
};

// Super Admin action logger for audit trail
export const logAdminAction = (action: string, entity: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== Role.SUPER_ADMIN) {
      return res.status(403).json({ message: 'Super Admin access required' });
    }

    // Store original send function
    const originalSend = res.send;
    
    // Override send to log after response
    res.send = function(data) {
      // Log the admin action
      prisma.auditLog.create({
        data: {
          user_id: req.user!.id,
          action,
          entity,
          entity_id: req.params.id ? parseInt(req.params.id) : null,
          new_values: {
            method: req.method,
            path: req.path,
            body: req.body,
            query: req.query,
            response_status: res.statusCode
          },
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      }).catch(error => {
        console.error('Failed to log admin action:', error);
      });

      // Call original send
      return originalSend.call(this, data);
    };

    next();
  };
};

// Prevent Super Admins from accessing host/client endpoints
export const blockSuperAdminFromUserEndpoints = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(); // Let requireAuth handle unauthenticated requests
  }

  if (req.user.role === Role.SUPER_ADMIN) {
    return res.status(403).json({ 
      message: 'Super Admins cannot access user endpoints. Use admin endpoints instead.',
      admin_endpoint: '/api/v1/admin' + req.path
    });
  }

  next();
};
