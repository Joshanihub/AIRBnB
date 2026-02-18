import { BookingStatus, PaymentStatus, Role } from '@prisma/client';
import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { requireSuperAdmin, logAdminAction } from '../middleware/super-admin.middleware.js';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import bcrypt from 'bcrypt';

const ok = (res: Response, data: any, message?: string) =>
  res.json({ success: true, ...(message ? { message } : {}), data });

const fail = (res: Response, error: string, code = 500) =>
  res.status(code).json({ success: false, error });

export const getOverview = [
  requireSuperAdmin,
  logAdminAction('VIEW_OVERVIEW', 'PLATFORM'),
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const [
        totalUsers,
        totalHosts,
        totalClients,
        totalSuperAdmins,
        totalProperties,
        activeProperties,
        totalBookings,
        pendingBookings,
        completedBookings,
        totalRevenue,
        activeSubscriptions
      ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: Role.HOST } }),
        prisma.user.count({ where: { role: Role.CLIENT } }),
        prisma.user.count({ where: { role: Role.SUPER_ADMIN } }),
        prisma.room.count(),
        prisma.room.count({ where: { is_published: true, is_active: true } }),
        prisma.booking.count(),
        prisma.booking.count({ where: { status: BookingStatus.pending } }),
        prisma.booking.count({ where: { status: BookingStatus.checked_out } }),
        prisma.payment.aggregate({ where: { status: PaymentStatus.paid }, _sum: { amount: true } }),
        prisma.subscription.count({ where: { status: 'active' } })
      ]);

      const recentActivity = await prisma.auditLog.findMany({
        take: 10,
        orderBy: { created_at: 'desc' },
        include: { users: { select: { id: true, name: true, email: true, role: true } } }
      });

      ok(res, {
        users: { total: totalUsers, hosts: totalHosts, clients: totalClients, superAdmins: totalSuperAdmins },
        properties: { total: totalProperties, active: activeProperties },
        bookings: { total: totalBookings, pending: pendingBookings, completed: completedBookings },
        revenue: { total: totalRevenue._sum.amount || 0, currency: 'USD' },
        subscriptions: { active: activeSubscriptions },
        recentActivity
      });
    } catch (error) {
      logger.error('Failed to get admin overview:', error);
      fail(res, 'Failed to retrieve overview data');
    }
  }
];

export const getHosts = [
  requireSuperAdmin,
  logAdminAction('VIEW_HOSTS', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 20, search, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = { role: Role.HOST };

      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { email: { contains: String(search), mode: 'insensitive' } },
          { business_name: { contains: String(search), mode: 'insensitive' } }
        ];
      }
      if (status === 'approved') where.host_approved = true;
      if (status === 'pending') where.host_approved = false;

      const [hosts, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            business_name: true,
            business_phone: true,
            host_approved: true,
            host_approved_at: true,
            is_verified: true,
            trust_score: true,
            createdAt: true,
            _count: { select: { Room: true, Booking: true } }
          }
        }),
        prisma.user.count({ where })
      ]);

      ok(res, {
        hosts,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (error) {
      logger.error('Failed to get hosts:', error);
      fail(res, 'Failed to retrieve hosts');
    }
  }
];

export const approveHost = [
  requireSuperAdmin,
  logAdminAction('APPROVE_HOST', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const host = await prisma.user.update({
        where: { id: Number(req.params.id) },
        data: {
          host_approved: true,
          host_approved_at: new Date(),
          host_approved_by: req.user!.id,
          is_verified: true
        }
      });

      await prisma.notification.create({
        data: {
          user_id: host.id,
          type: 'host_approved',
          title: 'Host Application Approved',
          message: 'Your host application has been approved.',
          redirect_url: '/host/dashboard'
        }
      });

      ok(res, host, 'Host approved successfully');
    } catch (error) {
      logger.error('Failed to approve host:', error);
      fail(res, 'Failed to approve host');
    }
  }
];

export const suspendHost = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_HOST', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { reason } = req.body;
      const host = await prisma.user.update({
        where: { id: Number(req.params.id) },
        data: { is_active: false, host_approved: false }
      });

      await prisma.room.updateMany({ where: { owner_id: host.id }, data: { is_active: false, is_published: false } });
      await prisma.notification.create({
        data: {
          user_id: host.id,
          type: 'host_suspended',
          title: 'Host Account Suspended',
          message: `Your host account has been suspended. Reason: ${reason || 'Policy violation'}`,
          redirect_url: '/support'
        }
      });

      ok(res, host, 'Host suspended successfully');
    } catch (error) {
      logger.error('Failed to suspend host:', error);
      fail(res, 'Failed to suspend host');
    }
  }
];

export const getUsers = [
  requireSuperAdmin,
  logAdminAction('VIEW_USERS', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 20, search, role, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { email: { contains: String(search), mode: 'insensitive' } }
        ];
      }
      if (role && role !== 'all') where.role = role;
      if (status === 'active') where.is_active = true;
      if (status === 'inactive') where.is_active = false;

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            is_active: true,
            is_verified: true,
            trust_score: true,
            createdAt: true,
            lastLoginAt: true,
            _count: { select: { Booking: true, Review: true } }
          }
        }),
        prisma.user.count({ where })
      ]);

      ok(res, { users, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) {
      logger.error('Failed to get users:', error);
      fail(res, 'Failed to retrieve users');
    }
  }
];

export const suspendUser = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = Number(req.params.id);
      const { reason } = req.body || {};

      if (!Number.isFinite(userId)) {
        return fail(res, 'Invalid user id', 400);
      }

      if (req.user?.id === userId) {
        return fail(res, 'Super admin cannot suspend their own account', 400);
      }

      const suspendedUser = await prisma.user.update({
        where: { id: userId },
        data: { is_active: false, host_approved: false }
      });

      if (suspendedUser.role === Role.HOST) {
        await prisma.room.updateMany({
          where: { owner_id: suspendedUser.id },
          data: { is_active: false, is_published: false }
        });
      }

      await prisma.notification.create({
        data: {
          user_id: suspendedUser.id,
          type: 'account_suspended',
          title: 'Account Suspended',
          message: `Your account was suspended by platform administration.${reason ? ` Reason: ${reason}` : ''}`,
          redirect_url: '/support'
        }
      });

      ok(res, { id: suspendedUser.id, is_active: suspendedUser.is_active }, 'User suspended successfully');
    } catch (error) {
      logger.error('Failed to suspend user:', error);
      fail(res, 'Failed to suspend user');
    }
  }
];

export const createUser = [
  requireSuperAdmin,
  logAdminAction('CREATE_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, email, password, role, phone } = req.body;

      const existingUser = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } });
      if (existingUser) {
        return fail(res, 'User with this email or phone already exists', 400);
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: { name, email, passwordHash, role, phone, is_active: true, is_verified: true },
        select: { id: true, name: true, email: true, role: true, phone: true, is_active: true, createdAt: true }
      });

      res.status(201).json({ success: true, message: 'User created successfully', data: user });
    } catch (error) {
      logger.error('Failed to create user:', error);
      fail(res, 'Failed to create user');
    }
  }
];

export const getProperties = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROPERTIES', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 20, search, status, featured } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { description: { contains: String(search), mode: 'insensitive' } }
        ];
      }

      if (status === 'published') where.is_published = true;
      if (status === 'draft') where.is_published = false;
      if (featured === 'true') where.is_spotlight = true;

      const [properties, total] = await Promise.all([
        prisma.room.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { created_at: 'desc' },
          include: {
            users: { select: { id: true, name: true, email: true } },
            RoomImage: { where: { is_primary: true }, take: 1 },
            _count: { select: { Booking: true, Review: true } }
          }
        }),
        prisma.room.count({ where })
      ]);

      ok(res, { properties, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) {
      logger.error('Failed to get properties:', error);
      fail(res, 'Failed to retrieve properties');
    }
  }
];

export const featureProperty = [
  requireSuperAdmin,
  logAdminAction('FEATURE_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { expiresAt } = req.body;
      const property = await prisma.room.update({
        where: { id: Number(req.params.id) },
        data: {
          is_spotlight: true,
          spotlight_expires_at: expiresAt ? new Date(expiresAt) : null
        }
      });

      ok(res, property, 'Property featured successfully');
    } catch (error) {
      logger.error('Failed to feature property:', error);
      fail(res, 'Failed to feature property');
    }
  }
];

export const approveProperty = [
  requireSuperAdmin,
  logAdminAction('APPROVE_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const property = await prisma.room.update({
        where: { id: Number(req.params.id) },
        data: { is_published: true, is_active: true, published_at: new Date() }
      });

      await prisma.notification.create({
        data: {
          user_id: property.owner_id,
          type: 'property_approved',
          title: 'Property Approved',
          message: 'Your property has been approved and is now live.',
          redirect_url: `/host/properties/${property.id}`
        }
      });

      ok(res, property, 'Property approved successfully');
    } catch (error) {
      logger.error('Failed to approve property:', error);
      fail(res, 'Failed to approve property');
    }
  }
];

export const suspendProperty = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { reason } = req.body;
      const property = await prisma.room.update({
        where: { id: Number(req.params.id) },
        data: { is_published: false, is_active: false }
      });

      await prisma.notification.create({
        data: {
          user_id: property.owner_id,
          type: 'property_suspended',
          title: 'Property Suspended',
          message: `Your property has been suspended. Reason: ${reason || 'Policy violation'}`,
          redirect_url: `/host/properties/${property.id}`
        }
      });

      ok(res, property, 'Property suspended successfully');
    } catch (error) {
      logger.error('Failed to suspend property:', error);
      fail(res, 'Failed to suspend property');
    }
  }
];

export const getBookings = [
  requireSuperAdmin,
  logAdminAction('VIEW_BOOKINGS', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};
      if (status && status !== 'all') where.status = status;

      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { created_at: 'desc' },
          include: {
            users: { select: { id: true, name: true, email: true } },
            Room: { include: { users: { select: { id: true, name: true, email: true } } } },
            Payment: true
          }
        }),
        prisma.booking.count({ where })
      ]);

      ok(res, { bookings, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) {
      logger.error('Failed to get bookings:', error);
      fail(res, 'Failed to retrieve bookings');
    }
  }
];

export const approveBooking = [
  requireSuperAdmin,
  logAdminAction('APPROVE_BOOKING', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const booking = await prisma.booking.update({
        where: { id: Number(req.params.id) },
        data: { status: BookingStatus.confirmed }
      });
      ok(res, booking, 'Booking approved successfully');
    } catch (error) {
      logger.error('Failed to approve booking:', error);
      fail(res, 'Failed to approve booking');
    }
  }
];

export const refundBooking = [
  requireSuperAdmin,
  logAdminAction('REFUND_BOOKING', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { reason } = req.body;
      const booking = await prisma.booking.findUnique({ where: { id: Number(req.params.id) }, include: { Payment: true } });
      if (!booking || !booking.Payment) return fail(res, 'Booking payment not found', 404);

      await prisma.payment.update({ where: { id: booking.Payment.id }, data: { status: PaymentStatus.refunded } });
      await prisma.booking.update({ where: { id: booking.id }, data: { status: BookingStatus.cancelled } });
      await prisma.notification.create({
        data: {
          user_id: booking.user_id,
          type: 'booking_refunded',
          title: 'Booking Refunded',
          message: `Your booking has been refunded. Reason: ${reason || 'Admin action'}`,
          redirect_url: '/client/bookings'
        }
      });

      ok(res, { bookingId: booking.id }, 'Booking refunded successfully');
    } catch (error) {
      logger.error('Failed to refund booking:', error);
      fail(res, 'Failed to refund booking');
    }
  }
];

export const getHighValueTransactions = [
  requireSuperAdmin,
  logAdminAction('VIEW_HIGH_VALUE_TRANSACTIONS', 'TRANSACTION'),
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const highValueThreshold = 10000;
      const transactions = await prisma.payment.findMany({
        where: { amount: { gte: highValueThreshold }, status: PaymentStatus.pending },
        include: {
          Booking: {
            include: {
              users: { select: { id: true, name: true, email: true } },
              Room: { select: { id: true, name: true } }
            }
          }
        },
        orderBy: { amount: 'desc' }
      });

      ok(res, transactions);
    } catch (error) {
      logger.error('Failed to get high-value transactions:', error);
      fail(res, 'Failed to retrieve high-value transactions');
    }
  }
];

export const verifyTransaction = [
  requireSuperAdmin,
  logAdminAction('VERIFY_TRANSACTION', 'TRANSACTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const transaction = await prisma.payment.update({
        where: { id: Number(req.params.id) },
        data: { status: PaymentStatus.paid, paid_at: new Date() }
      });
      ok(res, transaction, 'Transaction verified successfully');
    } catch (error) {
      logger.error('Failed to verify transaction:', error);
      fail(res, 'Failed to verify transaction');
    }
  }
];

export const confirmUserVerification = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_USER_VERIFICATION', 'SECURITY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { userId, verified } = req.body;
      const user = await prisma.user.update({
        where: { id: Number(userId) },
        data: { is_verified: !!verified }
      });
      ok(res, user, `User verification ${verified ? 'confirmed' : 'revoked'} successfully`);
    } catch (error) {
      logger.error('Failed to confirm user verification:', error);
      fail(res, 'Failed to update user verification');
    }
  }
];

export const confirmPaymentMethod = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_PAYMENT_METHOD', 'SECURITY'),
  async (_req: AuthenticatedRequest, res: Response) => {
    ok(res, {}, 'Payment method verification action recorded');
  }
];

export const confirmDataExport = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_DATA_EXPORT', 'SECURITY'),
  async (_req: AuthenticatedRequest, res: Response) => {
    ok(res, {}, 'Data export request processed');
  }
];

export const getPayments = [
  requireSuperAdmin,
  logAdminAction('VIEW_PAYMENTS', 'PAYMENT'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 20, status, search } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};
      if (status && status !== 'all') where.status = status;

      if (search) {
        where.OR = [
          { mpesa_transaction_id: { contains: String(search) } },
          { checkout_request_id: { contains: String(search) } }
        ];
      }

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { created_at: 'desc' },
          include: {
            Booking: {
              include: {
                users: { select: { id: true, name: true, email: true } },
                Room: { select: { id: true, name: true } }
              }
            }
          }
        }),
        prisma.payment.count({ where })
      ]);

      ok(res, { payments, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) {
      logger.error('Failed to get payments:', error);
      fail(res, 'Failed to retrieve payments');
    }
  }
];

export const getAuditLogs = [
  requireSuperAdmin,
  logAdminAction('VIEW_AUDIT_LOGS', 'AUDIT'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { page = 1, limit = 50, action, entity, userId } = req.query;
      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (action) where.action = { contains: String(action), mode: 'insensitive' };
      if (entity) where.entity = { contains: String(entity), mode: 'insensitive' };
      if (userId) where.user_id = Number(userId);

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { created_at: 'desc' },
          include: { users: { select: { id: true, name: true, email: true, role: true } } }
        }),
        prisma.auditLog.count({ where })
      ]);

      ok(res, { logs, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) {
      logger.error('Failed to get audit logs:', error);
      fail(res, 'Failed to retrieve audit logs');
    }
  }
];

export const seedUser = [
  requireSuperAdmin,
  logAdminAction('SEED_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (process.env.NODE_ENV === 'production') {
        return fail(res, 'User seeding is disabled in production', 403);
      }

      const { role, count = 1 } = req.body;
      const users: any[] = [];
      for (let i = 0; i < Number(count); i++) {
        const email = `test-${role}-${Date.now()}-${i}@bnb.app`;
        const password = await bcrypt.hash('TestPassword123!', 12);

        users.push(await prisma.user.create({
          data: {
            name: `Test ${role} ${i + 1}`,
            email,
            passwordHash: password,
            role,
            is_active: true,
            is_verified: true
          }
        }));
      }

      ok(res, users, `Created ${count} test ${role} users`);
    } catch (error) {
      logger.error('Failed to seed users:', error);
      fail(res, 'Failed to seed users');
    }
  }
];

export const getPromotions = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTIONS', 'PROMOTION'),
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const promotions = await prisma.promotion.findMany({
        include: { PromotionAssignment: true },
        orderBy: { created_at: 'desc' }
      });
      ok(res, promotions);
    } catch (error) {
      logger.error('Failed to get promotions:', error);
      fail(res, 'Failed to get promotions');
    }
  }
];

export const createPromotion = [
  requireSuperAdmin,
  logAdminAction('CREATE_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const promotionData = req.body;
      const promotion = await prisma.promotion.create({
        data: {
          code: promotionData.code,
          name: promotionData.name,
          description: promotionData.description || null,
          discount_percent: Number(promotionData.discount_percent || promotionData.discountPercent || 0),
          discount_amount: promotionData.discount_amount ? Number(promotionData.discount_amount) : null,
          target_type: promotionData.target_type || 'global',
          target_ids: Array.isArray(promotionData.target_ids) ? promotionData.target_ids.map((x: any) => Number(x)) : [],
          max_uses: promotionData.max_uses ? Number(promotionData.max_uses) : null,
          start_date: promotionData.start_date ? new Date(promotionData.start_date) : null,
          end_date: promotionData.end_date ? new Date(promotionData.end_date) : null,
          is_active: promotionData.is_active !== false
        }
      });

      ok(res, promotion, 'Promotion created successfully');
    } catch (error) {
      logger.error('Failed to create promotion:', error);
      fail(res, 'Failed to create promotion');
    }
  }
];

export const assignPromotion = [
  requireSuperAdmin,
  logAdminAction('ASSIGN_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { assigneeId } = req.body;

      const assignment = await prisma.promotionAssignment.create({
        data: {
          promotion_id: Number(id),
          user_id: Number(assigneeId),
          discount_used: 0
        }
      });

      ok(res, assignment, 'Promotion assigned successfully');
    } catch (error) {
      logger.error('Failed to assign promotion:', error);
      fail(res, 'Failed to assign promotion');
    }
  }
];

export const getMediaForModeration = [
  requireSuperAdmin,
  logAdminAction('VIEW_MEDIA_MODERATION', 'MEDIA'),
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const media = await prisma.media.findMany({
        where: { moderation_status: 'pending' },
        orderBy: { created_at: 'desc' }
      });
      ok(res, media);
    } catch (error) {
      logger.error('Failed to get media for moderation:', error);
      fail(res, 'Failed to get media for moderation');
    }
  }
];

export const approveMedia = [
  requireSuperAdmin,
  logAdminAction('APPROVE_MEDIA', 'MEDIA'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const media = await prisma.media.update({
        where: { id: Number(req.params.id) },
        data: {
          moderation_status: 'approved',
          moderated_by_admin: req.user!.id,
          moderated_at: new Date()
        }
      });

      ok(res, media, 'Media approved successfully');
    } catch (error) {
      logger.error('Failed to approve media:', error);
      fail(res, 'Failed to approve media');
    }
  }
];

export const getUserById = [
  requireSuperAdmin,
  logAdminAction('VIEW_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: Number(req.params.id) },
        select: {
          id: true, name: true, email: true, phone: true, role: true,
          is_active: true, is_verified: true, two_factor_enabled: true,
          trust_score: true, createdAt: true, lastLoginAt: true,
          business_name: true, host_approved: true, host_approved_at: true,
          preferred_language: true, preferred_currency: true,
          _count: { select: { Booking: true, Review: true, Room: true, RefreshToken: true } }
        }
      });
      if (!user) return fail(res, 'User not found', 404);
      ok(res, user);
    } catch (error) {
      logger.error('Failed to get user:', error);
      fail(res, 'Failed to retrieve user');
    }
  }
];

export const resetUserPassword = [
  requireSuperAdmin,
  logAdminAction('RESET_USER_PASSWORD', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = Number(req.params.id);
      const { newPassword } = req.body;

      if (!newPassword || newPassword.length < 8) {
        return fail(res, 'Password must be at least 8 characters', 400);
      }

      const passwordHash = await bcrypt.hash(newPassword, 12);
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash, updatedAt: new Date() }
      });

      // Revoke all sessions
      const deleted = await prisma.refreshToken.deleteMany({ where: { user_id: userId } });

      ok(res, { sessionsRevoked: deleted.count }, 'Password reset successfully. All sessions invalidated.');
    } catch (error) {
      logger.error('Failed to reset user password:', error);
      fail(res, 'Failed to reset password');
    }
  }
];

export const deleteUser = [
  requireSuperAdmin,
  logAdminAction('DELETE_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = Number(req.params.id);

      if (req.user?.id === userId) {
        return fail(res, 'Cannot delete your own account', 400);
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return fail(res, 'User not found', 404);

      // Soft delete: deactivate rather than hard delete in production
      await prisma.user.update({
        where: { id: userId },
        data: { is_active: false, updatedAt: new Date() }
      });

      // Revoke all sessions
      await prisma.refreshToken.deleteMany({ where: { user_id: userId } });

      ok(res, { id: userId }, 'User archived (soft-deleted). Sessions revoked.');
    } catch (error) {
      logger.error('Failed to delete user:', error);
      fail(res, 'Failed to delete user');
    }
  }
];

export const getUserSessions = [
  requireSuperAdmin,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = Number(req.params.id);
      const sessions = await prisma.refreshToken.findMany({
        where: { user_id: userId, expires_at: { gt: new Date() } },
        select: { id: true, device_info: true, expires_at: true, created_at: true },
        orderBy: { created_at: 'desc' }
      });
      ok(res, sessions);
    } catch (error) {
      logger.error('Failed to get user sessions:', error);
      fail(res, 'Failed to retrieve sessions');
    }
  }
];

export const revokeUserSession = [
  requireSuperAdmin,
  logAdminAction('REVOKE_SESSION', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { sessionId } = req.params;
      if (sessionId === 'all') {
        const deleted = await prisma.refreshToken.deleteMany({ where: { user_id: Number(req.params.id) } });
        return ok(res, { revoked: deleted.count }, 'All sessions revoked');
      }
      await prisma.refreshToken.delete({ where: { id: Number(sessionId) } });
      ok(res, {}, 'Session revoked');
    } catch (error) {
      logger.error('Failed to revoke session:', error);
      fail(res, 'Failed to revoke session');
    }
  }
];

export const rejectMedia = [
  requireSuperAdmin,
  logAdminAction('REJECT_MEDIA', 'MEDIA'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { reason } = req.body;
      const media = await prisma.media.update({
        where: { id: Number(req.params.id) },
        data: {
          moderation_status: 'rejected',
          moderation_note: reason || 'Rejected by admin',
          moderated_by_admin: req.user!.id,
          moderated_at: new Date()
        }
      });

      ok(res, media, 'Media rejected successfully');
    } catch (error) {
      logger.error('Failed to reject media:', error);
      fail(res, 'Failed to reject media');
    }
  }
];

export default {
  getOverview,
  getHosts,
  approveHost,
  suspendHost,
  getUsers,
  suspendUser,
  createUser,
  getProperties,
  featureProperty,
  approveProperty,
  suspendProperty,
  getBookings,
  approveBooking,
  refundBooking,
  getHighValueTransactions,
  verifyTransaction,
  confirmUserVerification,
  confirmPaymentMethod,
  confirmDataExport,
  getPayments,
  getAuditLogs,
  seedUser,
  getPromotions,
  createPromotion,
  assignPromotion,
  getMediaForModeration,
  approveMedia,
  rejectMedia
};
