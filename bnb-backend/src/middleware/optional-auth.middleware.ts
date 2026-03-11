/**
 * Optional Authentication Middleware
 * Attaches user info if token is present, but doesn't require it
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface OptionalAuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export const optionalAuth = async (
  req: OptionalAuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      return next();
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return next();
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
    
    try {
      const decoded = jwt.verify(token, jwtSecret) as { userId: number };
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          role: true
        }
      });

      if (user) {
        req.user = user;
      }
    } catch (jwtError) {
      // Token is invalid, but we continue without user
      console.log('Optional auth: Invalid token, continuing without user');
    }

    next();
  } catch (error) {
    // Error occurred, but we continue without user
    console.error('Optional auth middleware error:', error);
    next();
  }
};

export default optionalAuth;