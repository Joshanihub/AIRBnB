import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import * as jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { JWTPayload } from '../utils/jwt.js';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { 
        id: true, 
        email: true, 
        role: true,
        is_active: true
      }
    });

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Invalid token or inactive account' });
    }

    req.user = {
      id: user.id,
      email: user.email || '',
      role: user.role
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

export const requireOwnership = (resourceType: 'property' | 'booking') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication required' });

    const resourceId = parseInt(req.params.id || req.params.propertyId || req.params.bookingId);
    if (!resourceId) return res.status(400).json({ message: 'Resource ID required' });

    try {
      let ownerId: number | null = null;
      if (resourceType === 'property') {
        const resource = await prisma.room.findUnique({ where: { id: resourceId }, select: { owner_id: true } });
        ownerId = resource?.owner_id || null;
      } else if (resourceType === 'booking') {
        const resource = await prisma.booking.findUnique({ where: { id: resourceId }, include: { room: { select: { owner_id: true } } } });
        ownerId = resource?.room?.owner_id || null;
      }

      if (ownerId === null) return res.status(404).json({ message: 'Resource not found' });
      
      // SUPER_ADMIN has full access
      if (req.user.role === Role.SUPER_ADMIN) {
        return next();
      }
      
      if (req.user.id !== ownerId) return res.status(403).json({ message: 'Access denied' });

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Ownership check failed' });
    }
  };
};

export const requireFeature = (featureCode: string, enforceUsage: boolean = false) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication required' });

    try {
      // Check if user has an active subscription
      const subscription = await prisma.subscription.findFirst({
        where: {
          user_id: req.user.id,
          status: 'active',
          current_period_end: { gte: new Date() }
        },
        include: { plan: { include: { features: { include: { feature: true } } } } }
      });

      if (!subscription) {
        return res.status(403).json({ message: 'Active subscription required' });
      }

      // Check if the plan includes the required feature
      const hasFeature = subscription.plan.features.some(pf => pf.feature.code === featureCode);

      if (!hasFeature) {
        return res.status(403).json({ message: `Feature ${featureCode} not included in your plan` });
      }

      // If enforceUsage is true, check usage limits
      if (enforceUsage) {
        const usageRecord = await prisma.usageRecord.findUnique({
          where: {
            user_id_feature_id_period_start: {
              user_id: req.user.id,
              feature_id: subscription.plan.features.find(pf => pf.feature.code === featureCode)?.feature_id || 0,
              period_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        });

        const limit = subscription.plan.features.find(pf => pf.feature.code === featureCode)?.limit;

        if (limit && usageRecord && usageRecord.count >= limit) {
          return res.status(403).json({ message: `Usage limit exceeded for feature ${featureCode}` });
        }
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Feature check failed' });
    }
  };
};

export const requireHostApproval = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ message: 'Authentication required' });

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { role: true, host_approved: true }
    });

    if (!user || user.role !== Role.HOST) {
      return res.status(403).json({ message: 'Host access required' });
    }

    if (!user.host_approved) {
      return res.status(403).json({ message: 'Host approval required' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Host approval check failed' });
  }
};
