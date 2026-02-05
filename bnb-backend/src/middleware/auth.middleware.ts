import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.js';
import logger from '../utils/logger.js';
import { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  console.log('🔍 AUTH MIDDLEWARE: Checking request');
  console.log('🔑 Auth Header:', authHeader ? 'Present' : 'Missing');
  console.log('🛣️  Path:', req.path);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('❌ AUTH: No token provided');
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];
  console.log('🔑 Token length:', token.length);

  try {
    const decoded = verifyAccessToken(token);
    console.log('✅ AUTH: Token verified for user:', decoded.id, 'role:', decoded.role);
    req.user = decoded;
    next();
  } catch (error: any) {
    console.log('❌ AUTH: Token verification failed:', error.message);
    logger.error(`Auth Middleware Error: ${error.message}`);
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
};

export default authMiddleware;
