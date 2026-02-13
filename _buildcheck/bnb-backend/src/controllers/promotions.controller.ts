import { Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { requireSuperAdmin, logAdminAction } from '../middleware/super-admin.middleware.js';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

const isActiveInWindow = (start?: Date | null, end?: Date | null) => {
  const now = new Date();
  if (start && start > now) return false;
  if (end && end < now) return false;
  return true;
};

export const getPromotions = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTIONS', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { page = 1, limit = 20, search, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { code: { contains: String(search), mode: 'insensitive' } }
        ];
      }

      if (status === 'active') where.is_active = true;
      if (status === 'inactive') where.is_active = false;

      const [promotions, total] = await Promise.all([
        prisma.promotion.findMany({
          where,
          include: {
            PromotionAssignment: true,
            _count: { select: { PromotionAssignment: true } }
          },
          orderBy: { created_at: 'desc' },
          skip,
          take: Number(limit)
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
      res.status(500).json({ success: false, error: 'Failed to retrieve promotions' });
    }
  }
];

export const createPromotion = [
  requireSuperAdmin,
  logAdminAction('CREATE_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const {
        code,
        name,
        description,
        discountPercent,
        discountAmount,
        targetType = 'global',
        targetIds = [],
        maxUses,
        startDate,
        endDate,
        isActive = true
      } = req.body;

      if (!code || !name || !discountPercent) {
        return res.status(400).json({ success: false, error: 'code, name, discountPercent are required' });
      }

      const promotion = await prisma.promotion.create({
        data: {
          code: String(code),
          name: String(name),
          description: description ? String(description) : null,
          discount_percent: Number(discountPercent),
          discount_amount: discountAmount ? Number(discountAmount) : null,
          target_type: targetType,
          target_ids: Array.isArray(targetIds) ? targetIds.map((x: any) => Number(x)) : [],
          max_uses: maxUses ? Number(maxUses) : null,
          start_date: startDate ? new Date(startDate) : null,
          end_date: endDate ? new Date(endDate) : null,
          is_active: !!isActive
        }
      });

      res.status(201).json({ success: true, message: 'Promotion created successfully', data: promotion });
    } catch (error) {
      logger.error('Failed to create promotion:', error);
      res.status(500).json({ success: false, error: 'Failed to create promotion' });
    }
  }
];

export const assignPromotion = [
  requireSuperAdmin,
  logAdminAction('ASSIGN_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;
      const { userIds = [], bookingIds = [], discountUsed = 0 } = req.body;

      const promotion = await prisma.promotion.findUnique({ where: { id: Number(id) } });
      if (!promotion) {
        return res.status(404).json({ success: false, error: 'Promotion not found' });
      }

      if (!isActiveInWindow(promotion.start_date, promotion.end_date) || !promotion.is_active) {
        return res.status(400).json({ success: false, error: 'Promotion is not active' });
      }

      const rows: any[] = [];
      for (const userId of userIds as number[]) {
        rows.push({ promotion_id: Number(id), user_id: Number(userId), discount_used: Number(discountUsed) || 0 });
      }
      for (const bookingId of bookingIds as number[]) {
        rows.push({ promotion_id: Number(id), booking_id: Number(bookingId), discount_used: Number(discountUsed) || 0 });
      }

      if (rows.length === 0) {
        return res.status(400).json({ success: false, error: 'No assignees provided' });
      }

      const result = await prisma.promotionAssignment.createMany({ data: rows });

      res.json({
        success: true,
        message: `Promotion assigned ${result.count} time(s)`,
        data: { assignedCount: result.count }
      });
    } catch (error) {
      logger.error('Failed to assign promotion:', error);
      res.status(500).json({ success: false, error: 'Failed to assign promotion' });
    }
  }
];

export const runPromotionLottery = [
  requireSuperAdmin,
  logAdminAction('RUN_PROMOTION_LOTTERY', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;
      const { assigneeType = 'user', winnerCount = 10 } = req.body;

      const promotion = await prisma.promotion.findUnique({ where: { id: Number(id) } });
      if (!promotion) {
        return res.status(404).json({ success: false, error: 'Promotion not found' });
      }

      if (!isActiveInWindow(promotion.start_date, promotion.end_date) || !promotion.is_active) {
        return res.status(400).json({ success: false, error: 'Promotion is not active' });
      }

      const candidates = await prisma.user.findMany({
        where: {
          role: assigneeType === 'host' ? Role.HOST : Role.CLIENT,
          is_active: true
        },
        select: { id: true, name: true, email: true }
      });

      const pool = [...candidates];
      const winners: any[] = [];
      for (let i = 0; i < Math.min(Number(winnerCount), pool.length); i++) {
        const idx = Math.floor(Math.random() * pool.length);
        winners.push(pool[idx]);
        pool.splice(idx, 1);
      }

      if (winners.length > 0) {
        await prisma.promotionAssignment.createMany({
          data: winners.map((w) => ({
            promotion_id: Number(id),
            user_id: w.id,
            discount_used: 0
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
      res.status(500).json({ success: false, error: 'Failed to run promotion lottery' });
    }
  }
];

export const getPromotionAnalytics = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTION_ANALYTICS', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: any) => {
    try {
      const { id } = req.params;

      const promotion = await prisma.promotion.findUnique({
        where: { id: Number(id) },
        include: {
          PromotionAssignment: true,
          _count: { select: { PromotionAssignment: true } }
        }
      });

      if (!promotion) {
        return res.status(404).json({ success: false, error: 'Promotion not found' });
      }

      const totalAssignments = promotion._count.PromotionAssignment;
      const totalUsage = promotion.PromotionAssignment.reduce((sum, a) => sum + a.discount_used, 0);
      const userAssignments = promotion.PromotionAssignment.filter((a) => a.user_id !== null).length;
      const bookingAssignments = promotion.PromotionAssignment.filter((a) => a.booking_id !== null).length;

      res.json({
        success: true,
        data: {
          promotion,
          usage: {
            totalAssignments,
            totalUsage,
            userAssignments,
            bookingAssignments
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get promotion analytics:', error);
      res.status(500).json({ success: false, error: 'Failed to retrieve promotion analytics' });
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
