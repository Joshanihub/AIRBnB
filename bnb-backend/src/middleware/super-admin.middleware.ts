/**
 * Super Admin Middleware
 * Verifies super admin role and logs all super admin actions
 */

import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service.js';
import { Role } from '../generated/prisma/index.js';
import logger from '../utils/logger.js';

/**
 * Verify user is SUPER_ADMIN
 * If not, return 403 Forbidden
 */
export async function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Check if user is super admin
    if (user.role !== Role.SUPER_ADMIN) {
      logger.warn(`[SUPER_ADMIN_ACCESS] Unauthorized access attempt by ${user.id} (role: ${user.role})`);
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: 'Only super admins can access this resource',
      });
    }

    logger.debug(`[SUPER_ADMIN_ACCESS] ✓ Authorized: ${user.id} (${user.email})`);
    next();
  } catch (error) {
    logger.error('[SUPER_ADMIN_MIDDLEWARE] Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Log super admin action to audit trail
 * Call this after successful action
 */
export async function logSuperAdminAction(
  user_id: string,
  action: string,
  entity?: string,
  entityId?: string | number,
  details?: Record<string, any>
) {
  try {
    await prisma.audit_logs.create({
      data: {
        id: crypto.randomUUID(),
        user_id,
        action: `SUPER_ADMIN_${action}`,
        details: {
          entity,
          entityId: entityId ? String(entityId) : undefined,
          timestamp: new Date().toISOString(),
          ...details,
        },
        created_at: new Date(),
      },
    });

    logger.info(`[AUDIT_LOG] Super admin action: ${action} on ${entity}/${entityId} by ${user_id}`);
  } catch (error) {
    logger.error(`[AUDIT_LOG] Failed to log super admin action:`, error);
    // Don't fail the operation if audit logging fails
  }
}

/**
 * Express middleware that logs super admin API calls
 */
export function superAdminAuditLogger(req: Request, res: Response, next: NextFunction) {
  const originalSend = res.send;

  res.send = function (data) {
    if (req.user?.role === Role.SUPER_ADMIN) {
      const status = res.statusCode;
      const success = status >= 200 && status < 300;

      logger.info(`[SUPER_ADMIN_API] ${req.method} ${req.path}`, {
        user_id: req.user?.id,
        email: req.user?.email,
        status,
        success,
      });
    }

    return originalSend.call(this, data);
  };

  next();
}
