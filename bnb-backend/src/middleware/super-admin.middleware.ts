import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './rbac.middleware.js';
import { PrismaClient, Role } from '@prisma/client';
import prisma from '../config/db.js';

// Dedicated Super Admin authentication middleware
export const requireSuperAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (req.user.role !== Role.SUPER_ADMIN) {
    // Log unauthorized access attempt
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

  // Additional check: Ensure Super Admin doesn't have host attributes
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { host_approved: true, business_name: true, rooms: { select: { id: true }, take: 1 } }
  });

  if (user?.host_approved !== null || user?.business_name || user?.rooms.length > 0) {
    console.error('Security violation: Super Admin with host attributes detected', { userId: req.user.id });
    return res.status(403).json({ message: 'Account configuration error. Contact support.' });
  }

  next();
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
