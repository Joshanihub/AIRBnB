import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import * as jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: Role;
    host_approved?: boolean;
  };
}

export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }, // Fixed: was decoded.userId
      select: { 
        id: true, 
        email: true, 
        role: true, 
        host_approved: true 
      }
    });

    if (!user || !user.email) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      host_approved: user.host_approved || false
    };
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

export const requireHostApproval = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  if (req.user.role === 'host' as any && !req.user.host_approved) {
    return res.status(403).json({ message: 'Host account not approved' });
  }

  next();
};

export const requireOwnership = (resourceType: 'property' | 'booking') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const resourceId = parseInt(req.params.id || req.params.propertyId || req.params.bookingId);
    
    if (!resourceId) {
      return res.status(400).json({ message: 'Resource ID required' });
    }

    try {
      let ownerId: number | null = null;
      
      if (resourceType === 'property') {
        const property = await prisma.room.findUnique({
          where: { id: resourceId },
          select: { owner_id: true }
        });
        ownerId = property?.owner_id || null;
      } else if (resourceType === 'booking') {
        const booking = await prisma.booking.findUnique({
          where: { id: resourceId },
          include: { room: { select: { owner_id: true } } }
        });
        ownerId = booking?.room?.owner_id || null;
      }

      if (ownerId === null) {
        return res.status(404).json({ message: 'Resource not found' });
      }

      // Super admins can access everything
      if (req.user.role === 'super_admin' as any) {
        return next();
      }

      // Hosts can only access their own resources
      if (req.user.role === 'host' as any && req.user.id !== ownerId) {
        return res.status(403).json({ message: 'Access denied' });
      }

      // Clients can only access their own bookings
      if (req.user.role === 'client' as any && resourceType === 'booking') {
        const booking = await prisma.booking.findUnique({
          where: { id: resourceId },
          select: { user_id: true }
        });
        
        if (booking?.user_id !== req.user.id) {
          return res.status(403).json({ message: 'Access denied' });
        }
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: 'Ownership check failed' });
    }
  };
};
