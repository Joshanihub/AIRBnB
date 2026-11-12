import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service.js';
import { prisma } from '../services/prisma.service.js';
import logger from '../utils/logger.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        name?: string;
        roles?: string[];
        permissions?: string[];
      };
    }
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    name?: string;
    roles?: string[];
    permissions?: string[];
  };
}

export interface AuthenticatedRequest extends AuthRequest { }

/**
 * Authenticate middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
    }

    const token = authHeader.replace('Bearer ', '').trim();

    // Verify JWT token
    let payload;
    try {
      payload = authService.verifyAccessToken(token);
    } catch (error) {
      logger.warn('[AUTH_MIDDLEWARE] Invalid token:', error);
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
        code: 'AUTH_INVALID',
      });
    }

    // Fetch user from database to ensure they still exist and get current role
    const user = await prisma.users.findUnique({
      where: { id: payload.user_id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        is_active: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND',
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        error: 'Account is inactive',
        code: 'ACCOUNT_INACTIVE',
      });
    }

    // Attach user to request
    (req as AuthRequest).user = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name || undefined,
      roles: [user.role],
    };

    next();
  } catch (error) {
    logger.error('[AUTH_MIDDLEWARE] Unexpected error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
      code: 'AUTH_ERROR',
    });
  }
};

export const requireAuth = authenticate;

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't fail if no token
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.replace('Bearer ', '').trim();

    try {
      const payload = authService.verifyAccessToken(token);

      const user = await prisma.users.findUnique({
        where: { id: payload.user_id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          is_active: true,
        },
      });

      if (user && user.is_active) {
        (req as AuthRequest).user = {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name || undefined,
          roles: [user.role],
        };
      }
    } catch (error) {
      // Token invalid or expired, but that's okay for optional auth
      logger.debug('[AUTH_MIDDLEWARE] Optional auth failed:', error);
    }

    next();
  } catch (error) {
    logger.error('[AUTH_MIDDLEWARE] Unexpected error in optionalAuth:', error);
    next();
  }
};

/**
 * Require specific roles
 * Support both array and rest params: requireRole(['HOST']) or requireRole('HOST', 'ADMIN')
 */
export const requireRole = (...rolesArgs: any[]) => {
  // If first arg is array, use it. Otherwise use all args
  const roles = Array.isArray(rolesArgs[0]) ? rolesArgs[0] : rolesArgs;

  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
    }

    if (!roles.includes(authReq.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${roles.join(' or ')}`,
        code: 'FORBIDDEN',
      });
    }

    next();
  };
};

// Role-based middleware helpers
export const requireHost = requireRole(['HOST', 'ADMIN', 'SUPER_ADMIN']);
export const requireAdmin = requireRole(['ADMIN', 'SUPER_ADMIN']);
export const requireSuperAdmin = requireRole(['SUPER_ADMIN']);
