/**
 * Audit Service
 * Logs all sensitive actions for compliance and security
 */

import { PrismaClient, Role as UserRole } from '@prisma/client';

const prisma = new PrismaClient();

interface AuditLogInput {
  actorId: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  changes?: Record<string, any>;
  metadata?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
}

export class AuditService {
  /**
   * Create audit log entry
   */
  async log(input: AuditLogInput) {
    return await prisma.auditLog.create({
      data: {
        user_id: parseInt(input.actorId),
        action: input.action,
        entity: input.targetType,
        entity_id: parseInt(input.targetId),
        old_values: input.changes,
        new_values: input.metadata,
        ip_address: input.ipAddress,
        user_agent: input.userAgent
      }
    });
  }

  /**
   * Get audit logs with filters
   */
  async getLogs(filters: {
    actorId?: string;
    targetType?: string;
    targetId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const {
      actorId,
      targetType,
      targetId,
      action,
      startDate,
      endDate,
      page = 1,
      limit = 50
    } = filters;

    const skip = (page - 1) * limit;

    const where = {
      ...(actorId && { user_id: parseInt(actorId) }),
      ...(targetType && { entity: targetType }),
      ...(targetId && { entity_id: parseInt(targetId) }),
      ...(action && { action }),
      ...(startDate || endDate ? {
        created_at: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate })
        }
      } : {})
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.auditLog.count({ where })
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get audit trail for specific resource
   */
  async getResourceHistory(targetType: string, targetId: string) {
    return await prisma.auditLog.findMany({
      where: {
        entity: targetType,
        entity_id: parseInt(targetId)
      },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true
          }
        }
      },
      orderBy: {
        created_at: 'asc'
      }
    });
  }

  /**
   * Log subscription-related actions
   */
  async logSubscriptionAction(
    actorId: string,
    actorRole: UserRole,
    action: string,
    subscriptionId: string,
    changes?: Record<string, any>,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ) {
    return this.log({
      actorId,
      actorRole,
      action,
      targetType: 'subscription',
      targetId: subscriptionId,
      changes,
      metadata,
      ipAddress: ipAddress || '',
      userAgent: userAgent || ''
    });
  }

  /**
   * Log payment-related actions
   */
  async logPaymentAction(
    actorId: string,
    actorRole: UserRole,
    action: string,
    paymentId: string,
    changes?: Record<string, any>,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ) {
    return this.log({
      actorId,
      actorRole,
      action,
      targetType: 'payment',
      targetId: paymentId,
      changes,
      metadata,
      ipAddress: ipAddress || '',
      userAgent: userAgent || ''
    });
  }

  /**
   * Log room/property-related actions
   */
  async logRoomAction(
    actorId: string,
    actorRole: UserRole,
    action: string,
    roomId: string,
    changes?: Record<string, any>,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ) {
    return this.log({
      actorId,
      actorRole,
      action,
      targetType: 'room',
      targetId: roomId,
      changes,
      metadata,
      ipAddress: ipAddress || '',
      userAgent: userAgent || ''
    });
  }

  /**
   * Log user-related actions
   */
  async logUserAction(
    actorId: string,
    actorRole: UserRole,
    action: string,
    targetUserId: string,
    changes?: Record<string, any>,
    metadata?: Record<string, any>,
    ipAddress?: string,
    userAgent?: string
  ) {
    return this.log({
      actorId,
      actorRole,
      action,
      targetType: 'user',
      targetId: targetUserId,
      changes,
      metadata,
      ipAddress: ipAddress || '',
      userAgent: userAgent || ''
    });
  }
}
