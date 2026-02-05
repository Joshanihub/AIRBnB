/**
 * Audit Service
 * Logs all sensitive actions for compliance and security
 */

import { PrismaClient, UserRole, AuditAction } from '@prisma/client';

const prisma = new PrismaClient();

interface AuditLogInput {
  actorId: string;
  actorRole: UserRole;
  action: AuditAction;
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
        actorId: input.actorId,
        actorRole: input.actorRole,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        changes: input.changes,
        metadata: input.metadata,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent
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
    action?: AuditAction;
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
      ...(actorId && { actorId }),
      ...(targetType && { targetType }),
      ...(targetId && { targetId }),
      ...(action && { action }),
      ...(startDate || endDate ? {
        createdAt: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate })
        }
      } : {})
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          actor: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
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
        targetType,
        targetId
      },
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  }
}
