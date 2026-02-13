import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { PrismaClient } from '@prisma/client';

const sensitiveFields = {
  user: ['password_hash', 'otp', 'reset_token'],
  payment: ['card_number', 'cvv', 'expiry_date'],
  booking: ['payment_details'],
  admin: ['api_key']
};

/**
 * Create Audit Log
 */
export async function createAuditLog(data: {
  user_id: number;
  action: string;
  entity: string;
  entity_id: number;
  old_values?: any;
  new_values?: any;
  ip_address: string;
  user_agent: string;
}) {
  try {
    const auditLog = await prisma.auditLog.create({
      data: {
        user_id: data.user_id,
        action: data.action,
        entity: data.entity,
        entity_id: data.entity_id,
        old_values: data.old_values ? JSON.stringify(data.old_values) : undefined,
        new_values: data.new_values ? JSON.stringify(data.new_values) : undefined,
        ip_address: data.ip_address,
        user_agent: data.user_agent
      }
    });

    return auditLog;
  } catch (error: any) {
    logger.error('Create audit log error:', error);
    throw error;
  }
}

/**
 * Audit Middleware
 */
export async function auditMiddleware(req: Request, res: Response, next: NextFunction) {
  const { method, path, body, query } = req;

  // Only audit certain methods
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return next();
  }

  // Extract entity and ID from path
  const pathParts = path.split('/').filter(Boolean);
  const entity = pathParts[0];
  const entityId = pathParts[1] ? parseInt(pathParts[1]) : undefined;

  // Skip if entity is not recognized
  if (!entity || !['user', 'payment', 'booking', 'admin'].includes(entity)) {
    return next();
  }

  // Skip if no entity ID for update/delete operations
  if (['PUT', 'PATCH', 'DELETE'].includes(method) && !entityId) {
    return next();
  }

  // Skip if no user ID
  const user_id = (req as any).user?.id;
  if (!user_id) {
    return next();
  }

  // Determine action type
  let action: string;
  switch (method) {
    case 'POST':
      action = 'CREATE';
      break;
    case 'PUT':
    case 'PATCH':
      action = 'UPDATE';
      break;
    case 'DELETE':
      action = 'DELETE';
      break;
    default:
      return next();
  }

  // Get old data for update/delete operations
  let oldData: any = null;
  if (['PUT', 'PATCH', 'DELETE'].includes(method) && entityId) {
    try {
      const model = (prisma as any)[entity];
      if (model && typeof model.findFirst === 'function') {
        oldData = await model.findFirst({
          where: { id: entityId }
        });
      }
    } catch (error) {
      logger.error('Get old data error:', error);
    }
  }

  // Get new data for create/update operations
  let newData: any = null;
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    newData = body;
  }

  // Mask sensitive fields
  const fieldsToMask = sensitiveFields[entity as keyof typeof sensitiveFields] || [];
  fieldsToMask.forEach((field: string) => {
    if (oldData && oldData[field]) {
      oldData[field] = '***MASKED***';
    }
    if (newData && newData[field]) {
      newData[field] = '***MASKED***';
    }
  });

  // Create audit log
  createAuditLog({
    user_id,
    action,
    entity,
    entity_id: entityId!,
    old_values: oldData,
    new_values: newData,
ip_address: req.ip!,
user_agent: req.get('User-Agent')!
})
  .then(() => next())
  .catch(() => next());
}

/**
 * Sensitive Action Rate Limiter
 */
export async function sensitiveActionRateLimit(req: Request, res: Response, next: NextFunction) {
  const { method, path, body } = req;

  // Only apply to certain sensitive actions
  const sensitiveActions = [
    '/auth/login',
    '/auth/register',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/security/enable-two-factor',
    '/security/disable-two-factor',
    '/security/update-settings'
  ];

  if (!sensitiveActions.some(action => path.startsWith(action))) {
    return next();
  }

  const user_id = (req as any).user?.id;
  if (!user_id) {
    return next();
  }

  try {
    const recentActions = await prisma.auditLog.count({
      where: {
        user_id,
        action: { in: ['LOGIN', 'REGISTER', 'PASSWORD_RESET_REQUEST', 'PASSWORD_RESET_SUCCESS'] },
        created_at: { gt: new Date(Date.now() - 5 * 60 * 1000) } // Last 5 minutes
      }
    });

    // Limit to 5 attempts per 5 minutes
    if (recentActions >= 5) {
      return res.status(429).json({ message: 'Too many attempts. Please try again later.' });
    }

    next();
  } catch (error) {
    logger.error('Rate limit check error:', error);
    next();
  }
}