import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.js';
import logger from '../utils/logger.js';

export interface OptionalAuthRequest extends Request {
  user?: JWTPayload;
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
