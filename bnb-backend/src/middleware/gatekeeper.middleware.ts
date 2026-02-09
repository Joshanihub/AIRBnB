import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.js';

declare global {
  namespace Express {
    interface Request {
      gatekeeperAuthorized?: boolean;
    }
  }
}

export interface GatekeeperRequest extends Request {
  gatekeeperAuthorized?: boolean;
}

export const gatekeeperMiddleware = (req: GatekeeperRequest, res: Response, next: NextFunction) => {
  console.log('🔐 GATEKEEPER: Checking access to super admin login page');
  console.log('🛣️  Path:', req.path);
  console.log('🔑 Gatekeeper Auth Header:', req.headers['x-gatekeeper-auth'] ? 'Present' : 'Missing');

  const gatekeeperAuth = req.headers['x-gatekeeper-auth'] as string;
  const expectedGatekeeperKey = process.env.GATEKEEPER_SECRET_KEY;

  if (!expectedGatekeeperKey) {
    console.log('❌ GATEKEEPER: No gatekeeper key configured in environment');
    logger.error('Gatekeeper: GATEKEEPER_SECRET_KEY not configured');
    return res.status(500).json({ message: 'Server configuration error' });
  }

  if (!gatekeeperAuth || gatekeeperAuth !== expectedGatekeeperKey) {
    console.log('❌ GATEKEEPER: Invalid or missing gatekeeper key');
    logger.warn(`Gatekeeper: Unauthorized access attempt from ${req.ip}`);
    return res.status(403).json({ 
      message: 'Forbidden: Access denied',
      error: 'GATEKEEPER_AUTH_REQUIRED'
    });
  }

  console.log('✅ GATEKEEPER: Access granted');
  req.gatekeeperAuthorized = true;
  next();
};

export default gatekeeperMiddleware;
