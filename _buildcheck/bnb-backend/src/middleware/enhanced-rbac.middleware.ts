/**
 * Enhanced Role-Based Access Control (RBAC) Middleware
 * Unified, production-ready access control system
 * Addresses inconsistencies and provides comprehensive security
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import * as jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { JWTPayload } from '../utils/jwt.js';
import logger from '../utils/logger.js';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

/**
 * Enhanced authentication middleware with comprehensive validation
 */
export const requireAuth = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'Bearer token required' 
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { 
        id: true, 
        email: true, 
        role: true,
        is_active: true,
        host_approved: true,
        is_verified: true
      }
    });

    if (!user) {
      logger.warn(`Authentication failed: User ${decoded.id} not found`, { ip: req.ip });
      return res.status(401).json({ 
        success: false,
        error: 'USER_NOT_FOUND',
        message: 'Invalid token' 
      });
    }

    if (!user.is_active) {
      logger.warn(`Authentication failed: User ${user.id} is inactive`, { ip: req.ip });
      return res.status(401).json({ 
        success: false,
        error: 'ACCOUNT_INACTIVE',
        message: 'Account is deactivated' 
      });
    }

    // Validate role
    if (!Object.values(Role).includes(user.role)) {
      logger.error(`Invalid role detected: ${user.role} for user ${user.id}`, { ip: req.ip });
      return res.status(403).json({ 
        success: false,
        error: 'INVALID_ROLE',
        message: 'Account has invalid role assigned. Contact support.' 
      });
    }

    req.user = {
      id: user.id,
      email: user.email || '',
      role: user.role
    };

    // Log successful authentication for audit
    logger.info(`User authenticated: ${user.id} (${user.role})`, { 
      path: req.path, 
      method: req.method,
      ip: req.ip 
    });

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ 
        success: false,
        error: 'TOKEN_EXPIRED',
        message: 'Token has expired' 
      });
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ 
        success: false,
        error: 'INVALID_TOKEN',
        message: 'Invalid token format' 
      });
    }

    logger.error('Authentication error:', error);
    return res.status(500).json({ 
      success: false,
      error: 'AUTHENTICATION_ERROR',
      message: 'Authentication failed' 
    });
  }
};

/**
 * Enhanced role-based access control with detailed logging
 */
export const requireRole = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'You must be authenticated to access this resource'
      });
      return;
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      logger.warn(`Access denied: User ${req.user.id} (${userRole}) attempted to access ${req.path}`, {
        requiredRoles: allowedRoles,
        method: req.method,
        ip: req.ip
      });

      res.status(403).json({
        success: false,
        error: 'INSUFFICIENT_PERMISSIONS',
        message: `Access requires ${allowedRoles.join(' or ')} role. You have ${userRole} role.`,
        requiredRoles: allowedRoles,
        yourRole: userRole
      });
      return;
    }

    logger.info(`Access granted: User ${req.user.id} (${userRole}) accessing ${req.path}`, {
      method: req.method,
      ip: req.ip
    });

    next();
  };
};

/**
 * Resource ownership verification with enhanced security
 */
export const requireOwnership = (resourceType: 'property' | 'booking' | 'review' | 'user') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'Authentication required' 
      });
    }

    const resourceId = parseInt(
      req.params.id || 
      req.params.propertyId || 
      req.params.bookingId || 
      req.params.reviewId || 
      req.params.userId
    );

    if (!resourceId) {
      return res.status(400).json({ 
        success: false,
        error: 'MISSING_RESOURCE_ID',
        message: 'Resource ID is required' 
      });
    }

    try {
      let ownerId: number | null = null;
      let resourceExists = false;

      switch (resourceType) {
        case 'property':
          const property = await prisma.room.findUnique({ 
            where: { id: resourceId }, 
            select: { owner_id: true } 
          });
          ownerId = property?.owner_id || null;
          resourceExists = !!property;
          break;

        case 'booking':
          const booking = await prisma.booking.findUnique({ 
            where: { id: resourceId }, 
            include: { Room: { select: { owner_id: true } } } 
          });
          ownerId = booking?.Room?.owner_id || null;
          resourceExists = !!booking;
          break;

        case 'review':
          const review = await prisma.review.findUnique({ 
            where: { id: resourceId }, 
            select: { user_id: true } 
          });
          ownerId = review?.user_id || null;
          resourceExists = !!review;
          break;

        case 'user':
          // For user resources, check if user is accessing their own data
          ownerId = resourceId;
          resourceExists = !!(await prisma.user.findUnique({ where: { id: resourceId } }));
          break;
      }

      if (!resourceExists) {
        return res.status(404).json({ 
          success: false,
          error: 'RESOURCE_NOT_FOUND',
          message: `${resourceType} not found` 
        });
      }
      
      // Super admins have full access
      if (req.user.role === Role.SUPER_ADMIN) {
        logger.info(`Super Admin accessing ${resourceType} ${resourceId}`, {
          adminId: req.user.id,
          resourceType,
          resourceId,
          ip: req.ip
        });
        return next();
      }
      
      if (req.user.id !== ownerId) {
        logger.warn(`Ownership denied: User ${req.user.id} attempted to access ${resourceType} ${resourceId} owned by ${ownerId}`, {
          resourceType,
          resourceId,
          ownerId,
          ip: req.ip
        });

        return res.status(403).json({ 
          success: false,
          error: 'ACCESS_DENIED',
          message: 'You can only access your own resources' 
        });
      }

      next();
    } catch (error) {
      logger.error(`Ownership check failed for ${resourceType} ${resourceId}:`, error);
      return res.status(500).json({ 
        success: false,
        error: 'OWNERSHIP_CHECK_FAILED',
        message: 'Failed to verify resource ownership' 
      });
    }
  };
};

/**
 * Host-only access with proper role separation (blocks Super Admins)
 */
export const requireHostOnly = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false,
      error: 'AUTHENTICATION_REQUIRED',
      message: 'Authentication required' 
    });
  }

  // Super Admins should NOT access host endpoints
  if (req.user.role === Role.SUPER_ADMIN) {
    return res.status(403).json({ 
      success: false,
      error: 'ADMIN_ACCESS_DENIED',
      message: 'Super Admins cannot access host endpoints. Use admin endpoints instead.',
      admin_endpoint: '/api/v1/admin' + req.path
    });
  }

  if (req.user.role !== Role.HOST) {
    return res.status(403).json({ 
      success: false,
      error: 'HOST_ACCESS_REQUIRED',
      message: 'Host access required',
      current_role: req.user.role
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { host_approved: true, is_verified: true, is_active: true }
    });

    if (!user?.is_active) {
      return res.status(403).json({ 
        success: false,
        error: 'ACCOUNT_INACTIVE',
        message: 'Account is inactive' 
      });
    }

    if (!user.host_approved) {
      return res.status(403).json({ 
        success: false,
        error: 'HOST_APPROVAL_REQUIRED',
        message: 'Host approval required' 
      });
    }

    next();
  } catch (error) {
    logger.error('Host validation check failed:', error);
    return res.status(500).json({ 
      success: false,
      error: 'HOST_VALIDATION_FAILED',
      message: 'Failed to validate host status' 
    });
  }
};

/**
 * Host approval verification (deprecated - use requireHostOnly instead)
 */
export const requireHostApproval = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false,
      error: 'AUTHENTICATION_REQUIRED',
      message: 'Authentication required' 
    });
  }

  if (req.user.role !== Role.HOST) {
    return res.status(403).json({ 
      success: false,
      error: 'HOST_ACCESS_REQUIRED',
      message: 'Host access required' 
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { host_approved: true, is_verified: true }
    });

    if (!user?.host_approved) {
      return res.status(403).json({ 
        success: false,
        error: 'HOST_APPROVAL_REQUIRED',
        message: 'Host account must be approved to access this feature' 
      });
    }

    next();
  } catch (error) {
    logger.error('Host approval check failed:', error);
    return res.status(500).json({ 
      success: false,
      error: 'HOST_APPROVAL_CHECK_FAILED',
      message: 'Failed to verify host approval status' 
    });
  }
};

/**
 * Feature-based access control with subscription validation
 */
export const requireFeature = (featureCode: string, enforceUsage: boolean = false) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'Authentication required' 
      });
    }

    // Super admins bypass feature checks
    if (req.user.role === Role.SUPER_ADMIN) {
      return next();
    }

    try {
      const subscription = await prisma.subscription.findFirst({
        where: {
          user_id: req.user.id,
          status: 'active',
          current_period_end: { gte: new Date() }
        },
        include: { 
          Plan: { 
            include: { 
              PlanFeature: { 
                include: { 
                  Feature: true
                } 
              } 
            } 
          } 
        }
      });

      if (!subscription) {
        return res.status(403).json({ 
          success: false,
          error: 'SUBSCRIPTION_REQUIRED',
          message: 'Active subscription required to access this feature' 
        });
      }

      const planFeature = subscription.Plan.PlanFeature.find((pf: any) => pf.Feature.code === featureCode);
      
      if (!planFeature) {
        return res.status(403).json({ 
          success: false,
          error: 'FEATURE_NOT_INCLUDED',
          message: `Feature ${featureCode} is not included in your current plan` 
        });
      }

      // Check usage limits if enforcement is enabled
      if (enforceUsage && planFeature.limit) {
        const usageRecord = await prisma.usageRecord.findUnique({
          where: {
            user_id_feature_id_period_start: {
              user_id: req.user.id,
              feature_id: planFeature.feature_id,
              period_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        });

        const currentUsage = usageRecord?.count || 0;
        
        if (currentUsage >= planFeature.limit) {
          return res.status(403).json({ 
            success: false,
            error: 'USAGE_LIMIT_EXCEEDED',
            message: `Usage limit exceeded for feature ${featureCode}. Limit: ${planFeature.limit}, Used: ${currentUsage}` 
          });
        }
      }

      next();
    } catch (error) {
      logger.error(`Feature check failed for ${featureCode}:`, error);
      return res.status(500).json({ 
        success: false,
        error: 'FEATURE_CHECK_FAILED',
        message: 'Failed to verify feature access' 
      });
    }
  };
};

/**
 * Convenience role checkers
 */
export const requireClient = requireRole(Role.CLIENT);
export const requireHost = requireRole(Role.HOST);
export const requireSuperAdmin = requireRole(Role.SUPER_ADMIN);
export const requireClientOrHost = requireRole(Role.CLIENT, Role.HOST);
export const requireHostOrSuperAdmin = requireRole(Role.HOST, Role.SUPER_ADMIN);

/**
 * Comprehensive audit logging middleware
 */
export const auditAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const user = req.user;
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;
  const ip = req.ip || req.socket.remoteAddress;
  const userAgent = req.get('User-Agent');

  const auditData = {
    timestamp,
    userId: user?.id || null,
    userRole: user?.role || null,
    method,
    path,
    ip,
    userAgent,
    body: req.method !== 'GET' ? req.body : undefined,
    query: req.query
  };

  if (user) {
    logger.info(`[AUDIT] Authenticated access`, auditData);
  } else {
    logger.info(`[AUDIT] Anonymous access`, auditData);
  }

  // Store audit data for later processing if needed
  req.auditData = auditData;

  next();
};

/**
 * Extend Express Request type to include audit data
 */
declare global {
  namespace Express {
    interface Request {
      auditData?: any;
    }
  }
}

export default {
  requireAuth,
  requireRole,
  requireOwnership,
  requireHostApproval,
  requireHostOnly,
  requireFeature,
  requireClient,
  requireHost,
  requireSuperAdmin,
  requireClientOrHost,
  requireHostOrSuperAdmin,
  auditAccess
};
