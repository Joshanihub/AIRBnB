/**
 * Promotions Engine
 * Flexible discount management with assignment and lottery features
 */

import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { requireSuperAdmin, logAdminAction } from '../middleware/super-admin.middleware.js';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

interface CreatePromotionData {
  name: string;
  type: 'percentage' | 'fixed' | 'free_nights';
  target: 'global' | 'host' | 'user' | 'property';
  criteria: any;
  discountValue: number;
  startAt: string;
  endAt?: string;
  code?: string;
  usageLimit?: number;
}

/**
 * GET /admin/promotions
 * List all promotions with filters
 */
export const getPromotions = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTIONS', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        type,
        status,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { code: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      if (type && type !== 'all') {
        where.type = type;
      }

      if (status === 'active') {
        where.is_active = true;
      } else if (status === 'inactive') {
        where.is_active = false;
      }

      const [promotions, total] = await Promise.all([
        prisma.promotion.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
          include: {
            createdByAdminUser: {
              select: { id: true, name: true, email: true }
            },
            PromotionAssignment: {
              include: {
                promotion: true
              }
            },
            _count: {
              select: {
                PromotionAssignment: true
              }
            }
          }
        }),
        prisma.promotion.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          promotions,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get promotions:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve promotions'
      });
    }
  }
];

/**
 * POST /admin/promotions
 * Create a new promotion
 */
export const createPromotion = [
  requireSuperAdmin,
  logAdminAction('CREATE_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const data: CreatePromotionData = req.body;
      const adminId = req.user!.id;

      // Validate promotion data
      if (data.discountValue <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Discount value must be greater than 0'
        });
      }

      if (data.type === 'percentage' && data.discountValue > 100) {
        return res.status(400).json({
          success: false,
          error: 'Percentage discount cannot exceed 100%'
        });
      }

      const promotion = await prisma.promotion.create({
        data: {
          name: data.name,
          type: data.type,
          target: data.target,
          criteria: data.criteria || {},
          discountValue: data.discountValue,
          startAt: new Date(data.startAt),
          endAt: data.endAt ? new Date(data.endAt) : null,
          code: data.code,
          usageLimit: data.usageLimit,
          createdByAdmin: adminId
        },
        include: {
          createdByAdminUser: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      res.status(201).json({
        success: true,
        message: 'Promotion created successfully',
        data: promotion
      });
    } catch (error) {
      logger.error('Failed to create promotion:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create promotion'
      });
    }
  }
];

/**
 * POST /admin/promotions/:id/assign
 * Assign promotion to specific users/hosts/properties
 */
export const assignPromotion = [
  requireSuperAdmin,
  logAdminAction('ASSIGN_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;
      const { assigneeType, assigneeIds, expiresAt } = req.body;

      if (!['user', 'host', 'property'].includes(assigneeType)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid assignee type'
        });
      }

      const promotion = await prisma.promotion.findUnique({
        where: { id: Number(id) }
      });

      if (!promotion) {
        return res.status(404).json({
          success: false,
          error: 'Promotion not found'
        });
      }

      // Create assignments in batch
      const assignments = assigneeIds.map((assigneeId: number) => ({
        promotionId: Number(id),
        assigneeType,
        assigneeId,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      }));

      const result = await prisma.promotionAssignment.createMany({
        data: assignments,
        skipDuplicates: true
      });

      res.json({
        success: true,
        message: `Promotion assigned to ${result.count} ${assigneeType}(s)`,
        data: { assignedCount: result.count }
      });
    } catch (error) {
      logger.error('Failed to assign promotion:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to assign promotion'
      });
    }
  }
];

/**
 * POST /admin/promotions/:id/lottery
 * Run lottery for promotion assignment
 */
export const runPromotionLottery = [
  requireSuperAdmin,
  logAdminAction('RUN_PROMOTION_LOTTERY', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;
      const { 
        assigneeType, 
        winnerCount, 
        criteria,
        excludeExisting = false 
      } = req.body;

      const promotion = await prisma.promotion.findUnique({
        where: { id: Number(id) }
      });

      if (!promotion) {
        return res.status(404).json({
          success: false,
          error: 'Promotion not found'
        });
      }

      // Get eligible candidates based on criteria
      let candidates: any[] = [];

      if (assigneeType === 'user') {
        candidates = await prisma.user.findMany({
          where: {
            role: Role.CLIENT,
            is_active: true,
            is_verified: true,
            ...(criteria?.minBookings && {
              Booking: {
                some: {
                  status: 'checked_out'
                }
              }
            }),
            ...(criteria?.minSpent && {
              Payment: {
                some: {
                  status: 'paid',
                  amount: { gte: criteria.minSpent }
                }
              }
            })
          },
          select: { id: true, name: true, email: true }
        });
      } else if (assigneeType === 'host') {
        candidates = await prisma.user.findMany({
          where: {
            role: Role.HOST,
            is_active: true,
            host_approved: true,
            ...(criteria?.minProperties && {
              Room: {
                some: {
                  is_published: true
                }
              }
            })
          },
          select: { id: true, name: true, email: true }
        });
      }

      // Exclude existing assignments if requested
      if (excludeExisting) {
        const existingAssignments = await prisma.promotionAssignment.findMany({
          where: {
            promotionId: Number(id),
            assigneeType
          },
          select: { assigneeId: true }
        });

        const existingIds = new Set(existingAssignments.map(a => a.assigneeId));
        candidates = candidates.filter(c => !existingIds.has(c.id));
      }

      // Run lottery
      const winners: any[] = [];
      const candidatePool = [...candidates];
      
      for (let i = 0; i < Math.min(winnerCount, candidatePool.length); i++) {
        const randomIndex = Math.floor(Math.random() * candidatePool.length);
        winners.push(candidatePool[randomIndex]);
        candidatePool.splice(randomIndex, 1);
      }

      // Create assignments for winners
      if (winners.length > 0) {
        const assignments = winners.map(winner => ({
          promotionId: Number(id),
          assigneeType,
          assigneeId: winner.id,
          expiresAt: criteria?.expiresAt ? new Date(criteria.expiresAt) : null
        }));

        await prisma.promotionAssignment.createMany({
          data: assignments
        });

        // Create notifications for winners
        await prisma.notification.createMany({
          data: winners.map(winner => ({
            user_id: winner.id,
            type: 'promotion_won',
            title: 'Congratulations! You Won a Promotion',
            message: `You've been selected for our special promotion: ${promotion.name}`,
            redirect_url: '/client/promotions'
          }))
        });
      }

      res.json({
        success: true,
        message: `Lottery completed. ${winners.length} winners selected.`,
        data: {
          totalCandidates: candidates.length,
          winnersSelected: winners.length,
          winners
        }
      });
    } catch (error) {
      logger.error('Failed to run promotion lottery:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to run promotion lottery'
      });
    }
  }
];

/**
 * GET /admin/promotions/:id/analytics
 * Get promotion analytics and usage
 */
export const getPromotionAnalytics = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTION_ANALYTICS', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;

      const promotion = await prisma.promotion.findUnique({
        where: { id: Number(id) },
        include: {
          PromotionAssignment: {
            include: {
              promotion: true
            }
          },
          _count: {
            select: {
              PromotionAssignment: true
            }
          }
        }
      });

      if (!promotion) {
        return res.status(404).json({
          success: false,
          error: 'Promotion not found'
        });
      }

      // Calculate usage statistics
      const totalAssignments = promotion._count.PromotionAssignment;
      const usedAssignments = promotion.PromotionAssignment.filter(a => a.usedCount > 0).length;
      const totalUsage = promotion.PromotionAssignment.reduce((sum, a) => sum + a.usedCount, 0);

      // Get usage by assignee type
      const usageByType = promotion.PromotionAssignment.reduce((acc: any, assignment) => {
        acc[assignment.assigneeType] = (acc[assignment.assigneeType] || 0) + 1;
        return acc;
      }, {});

      const analytics = {
        promotion: {
          id: promotion.id,
          name: promotion.name,
          type: promotion.type,
          discountValue: promotion.discountValue,
          usageLimit: promotion.usageLimit,
          usedCount: promotion.usedCount
        },
        usage: {
          totalAssignments,
          usedAssignments,
          totalUsage,
          usageRate: totalAssignments > 0 ? (usedAssignments / totalAssignments) * 100 : 0
        },
        usageByType,
        assignments: promotion.PromotionAssignment
      };

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      logger.error('Failed to get promotion analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve promotion analytics'
      });
    }
  }
];

export default {
  getPromotions,
  createPromotion,
  assignPromotion,
  runPromotionLottery,
  getPromotionAnalytics
};
