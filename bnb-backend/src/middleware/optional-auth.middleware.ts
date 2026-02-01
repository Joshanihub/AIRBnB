import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import logger from '../utils/logger';

export interface OptionalAuthRequest extends Request {
  user?: {
    id: number;
    role: string;
    email?: string;
  };
}

export const optionalAuthMiddleware = (req: OptionalAuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No token provided, continue without user
    return next();
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
  } catch (error: any) {
    logger.warn(`Optional Auth Middleware Warning: ${error.message}`);
    // Continue without user on invalid token
  }

  next();
};

export default optionalAuthMiddleware;
