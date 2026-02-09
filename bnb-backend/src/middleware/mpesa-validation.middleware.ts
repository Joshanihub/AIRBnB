import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.js';

// A simple IP-based validation. For production, a more robust solution is recommended.
const allowedIps = process.env.MPESA_ALLOWED_IPS?.split(',') || [];

export const validateMpesaCallback = (req: Request, res: Response, next: NextFunction) => {
  const requestIp = req.ip;

  if (process.env.NODE_ENV !== 'development' && !allowedIps.includes(requestIp || '')) {
    logger.warn(`Blocked M-Pesa callback from unauthorized IP: ${requestIp}`);
    return res.status(403).json({ message: 'Unauthorized IP address.' });
  }

  next();
};
