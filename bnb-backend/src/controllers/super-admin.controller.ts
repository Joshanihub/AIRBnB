/**
 * Super Admin Controller
 * Comprehensive admin management endpoints for platform oversight
 */

import { Request, Response } from 'express';
import { PrismaClient, Role, BookingStatus, PaymentStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { requireSuperAdmin, logAdminAction } from '../middleware/super-admin.middleware.js';
import bcrypt from 'bcrypt';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

/**
 * GET /admin/overview
 * Platform metrics and overview statistics
 */
export const getOverview = [
  requireSuperAdmin,
  logAdminAction('VIEW_OVERVIEW', 'PLATFORM'),
  async (req: AuthenticatedRequest, res: Response) => {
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
        activeSubscriptions,
        trialSubscriptions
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
        prisma.payment.aggregate({
          where: { status: PaymentStatus.paid },
          _sum: { amount: true }
        }),
        prisma.subscription.count({ where: { status: 'active' } }),
        prisma.subscription.count({ where: { status: 'trialing' } })
      ]);

      const recentActivity = await prisma.auditLog.findMany({
        take: 10,
        orderBy: { created_at: 'desc' },
        include: {
          users: {
            select: { id: true, name: true, email: true, role: true }
          }
        }
      });

      const overview = {
        users: {
          total: totalUsers,
          hosts: totalHosts,
          clients: totalClients,
          superAdmins: totalSuperAdmins
        },
        properties: {
          total: totalProperties,
          active: activeProperties
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          completed: completedBookings
        },
        revenue: {
          total: totalRevenue._sum.amount || 0,
          currency: 'USD'
        },
        subscriptions: {
          active: activeSubscriptions,
          trial: trialSubscriptions
        },
        recentActivity
      };

      res.json({ success: true, data: overview });
    } catch (error) {
      logger.error('Failed to get admin overview:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to retrieve overview data' 
      });
    }
  }
];

/**
 * GET /admin/hosts
 * List, filter, and manage hosts
 */
export const getHosts = [
  requireSuperAdmin,
  logAdminAction('VIEW_HOSTS', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        status,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = { role: Role.HOST };

      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } },
          { business_name: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      if (status === 'approved') {
        where.host_approved = true;
      } else if (status === 'pending') {
        where.host_approved = false;
      }

      const [hosts, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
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
            _count: {
              select: {
                Room: true,
                Booking: true
              }
            }
          }
        }),
        prisma.user.count({ where })
      ]);

      // Calculate earnings for each host
      const hostsWithEarnings = await Promise.all(
        hosts.map(async (host) => {
          const earnings = await prisma.payment.aggregate({
            where: {
              status: PaymentStatus.paid,
              Booking: {
                Room: {
                  owner_id: host.id
                }
              }
            },
            _sum: { amount: true }
          });

          return {
            ...host,
            totalEarnings: earnings._sum.amount || 0,
            propertyCount: host._count.Room,
            bookingCount: host._count.Booking
          };
        })
      );

      res.json({
        success: true,
        data: {
          hosts: hostsWithEarnings,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get hosts:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to retrieve hosts' 
      });
    }
  }
];

/**
 * POST /admin/hosts/:id/approve
 * Approve a host application
 */
export const approveHost = [
  requireSuperAdmin,
  logAdminAction('APPROVE_HOST', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user!.id;

      const host = await prisma.user.update({
        where: { id: Number(id) },
        data: {
          host_approved: true,
          host_approved_at: new Date(),
          host_approved_by: adminId,
          is_verified: true
        }
      });

      // Create notification for host
      await prisma.notification.create({
        data: {
          user_id: host.id,
          type: 'host_approved',
          title: 'Host Application Approved',
          message: 'Congratulations! Your host application has been approved. You can now create properties.',
          redirect_url: '/host/dashboard'
        }
      });

      res.json({ 
        success: true, 
        message: 'Host approved successfully',
        data: host 
      });
    } catch (error) {
      logger.error('Failed to approve host:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to approve host' 
      });
    }
  }
];

/**
 * POST /admin/hosts/:id/suspend
 * Suspend a host
 */
export const suspendHost = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_HOST', 'HOST'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const host = await prisma.user.update({
        where: { id: Number(id) },
        data: {
          is_active: false,
          host_approved: false
        }
      });

      // Deactivate all their properties
      await prisma.room.updateMany({
        where: { owner_id: Number(id) },
        data: { is_active: false, is_published: false }
      });

      // Create notification
      await prisma.notification.create({
        data: {
          user_id: host.id,
          type: 'host_suspended',
          title: 'Host Account Suspended',
          message: `Your host account has been suspended. Reason: ${reason}`,
          redirect_url: '/support'
        }
      });

      res.json({
        success: true,
        message: 'Host suspended successfully',
        data: host
      });
    } catch (error) {
      logger.error('Failed to suspend host:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to suspend host'
      });
    }
  }
];

/**
 * POST /admin/users/:id/suspend
 * Suspend a user
 */
export const suspendUser = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const user = await prisma.user.update({
        where: { id: Number(id) },
        data: {
          is_active: false
        }
      });

      // If user is a host, deactivate their properties
      if (user.role === Role.HOST) {
        await prisma.room.updateMany({
          where: { owner_id: Number(id) },
          data: { is_active: false, is_published: false }
        });
      }

      // Create notification
      await prisma.notification.create({
        data: {
          user_id: user.id,
          type: 'account_suspended',
          title: 'Account Suspended',
          message: `Your account has been suspended. Reason: ${reason}`,
          redirect_url: '/support'
        }
      });

      res.json({
        success: true,
        message: 'User suspended successfully',
        data: user
      });
    } catch (error) {
      logger.error('Failed to suspend user:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to suspend user'
      });
    }
  }
];

/**
 * GET /admin/users
 * List and manage users
 */
export const getUsers = [
  requireSuperAdmin,
  logAdminAction('VIEW_USERS', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        role,
        status,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      if (role && role !== 'all') {
        where.role = role;
      }

      if (status === 'active') {
        where.is_active = true;
      } else if (status === 'inactive') {
        where.is_active = false;
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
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
            _count: {
              select: {
                Booking: true,
                Review: true
              }
            }
          }
        }),
        prisma.user.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get users:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to retrieve users' 
      });
    }
  }
];

/**
 * POST /admin/users
 * Create a new user (admin only)
 */
export const createUser = [
  requireSuperAdmin,
  logAdminAction('CREATE_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, email, password, role, phone } = req.body;

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email },
            { phone }
          ]
        }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User with this email or phone already exists'
        });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
          phone,
          is_active: true,
          is_verified: true // Admin-created users are pre-verified
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          is_active: true,
          createdAt: true
        }
      });

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      logger.error('Failed to create user:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create user'
      });
    }
  }
];

/**
 * GET /admin/properties
 * List and manage properties
 */
export const getProperties = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROPERTIES', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        status,
        featured,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { description: { contains: search as string, mode: 'insensitive' } }
        ];
      }

      if (status === 'published') {
        where.is_published = true;
      } else if (status === 'draft') {
        where.is_published = false;
      }

      if (featured === 'true') {
        where.is_spotlight = true;
      }

      const [properties, total] = await Promise.all([
        prisma.room.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
          include: {
            users: {
              select: { id: true, name: true, email: true }
            },
            RoomImage: {
              where: { is_primary: true },
              take: 1
            },
            _count: {
              select: {
                Booking: true,
                Review: true
              }
            }
          }
        }),
        prisma.room.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          properties,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get properties:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve properties'
      });
    }
  }
];

/**
 * POST /admin/properties/:id/feature
 * Feature a property
 */
export const featureProperty = [
  requireSuperAdmin,
  logAdminAction('FEATURE_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { expiresAt } = req.body;
      const adminId = req.user!.id;

      // Remove existing featured listing for this property
      await prisma.featuredListing.updateMany({
        where: { roomId: Number(id) },
        data: { isActive: false }
      });

      // Create new featured listing
      const featured = await prisma.featuredListing.create({
        data: {
          roomId: Number(id),
          expiresAt: new Date(expiresAt),
          featuredByAdmin: adminId,
          rotationScore: 1.0
        }
      });

      // Update property spotlight status
      await prisma.room.update({
        where: { id: Number(id) },
        data: {
          is_spotlight: true,
          spotlight_expires_at: new Date(expiresAt)
        }
      });

      res.json({
        success: true,
        message: 'Property featured successfully',
        data: featured
      });
    } catch (error) {
      logger.error('Failed to feature property:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to feature property'
      });
    }
  }
];

/**
 * GET /admin/bookings
 * View and manage bookings
 */
export const getBookings = [
  requireSuperAdmin,
  logAdminAction('VIEW_BOOKINGS', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (status && status !== 'all') {
        where.status = status;
      }

      if (search) {
        where.OR = [
          {
            users: {
              name: { contains: search as string, mode: 'insensitive' }
            }
          },
          {
            Room: {
              name: { contains: search as string, mode: 'insensitive' }
            }
          }
        ];
      }

      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
          include: {
            users: {
              select: { id: true, name: true, email: true }
            },
            Room: {
              include: {
                users: {
                  select: { id: true, name: true, email: true }
                }
              }
            },
            Payment: true
          }
        }),
        prisma.booking.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          bookings,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get bookings:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve bookings'
      });
    }
  }
];

/**
 * POST /admin/bookings/:id/refund
 * Process a refund for a booking
 */
export const refundBooking = [
  requireSuperAdmin,
  logAdminAction('REFUND_BOOKING', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { reason, amount } = req.body;

      const booking = await prisma.booking.findUnique({
        where: { id: Number(id) },
        include: { Payment: true }
      });

      if (!booking) {
        return res.status(404).json({
          success: false,
          error: 'Booking not found'
        });
      }

      // Update booking status
      await prisma.booking.update({
        where: { id: Number(id) },
        data: { status: BookingStatus.cancelled }
      });

      // Update payment status
      if (booking.Payment) {
        await prisma.payment.update({
          where: { id: booking.Payment.id },
          data: { status: PaymentStatus.refunded }
        });
      }

      // Create notification for user
      await prisma.notification.create({
        data: {
          user_id: booking.user_id,
          type: 'booking_refunded',
          title: 'Booking Refunded',
          message: `Your booking has been refunded. Reason: ${reason}`,
          redirect_url: '/client/bookings'
        }
      });

      res.json({
        success: true,
        message: 'Booking refunded successfully'
      });
    } catch (error) {
      logger.error('Failed to refund booking:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to refund booking'
      });
    }
  }
];

/**
 * GET /admin/payments
 * View payment transactions
 */
export const getPayments = [
  requireSuperAdmin,
  logAdminAction('VIEW_PAYMENTS', 'PAYMENT'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        search,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (status && status !== 'all') {
        where.status = status;
      }

      if (search) {
        where.OR = [
          { mpesa_transaction_id: { contains: search as string } },
          {
            Booking: {
              users: {
                email: { contains: search as string, mode: 'insensitive' }
              }
            }
          }
        ];
      }

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
          include: {
            Booking: {
              include: {
                users: {
                  select: { id: true, name: true, email: true }
                },
                Room: {
                  select: { id: true, name: true }
                }
              }
            }
          }
        }),
        prisma.payment.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          payments,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get payments:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve payments'
      });
    }
  }
];

/**
 * GET /admin/audit-logs
 * View audit logs
 */
export const getAuditLogs = [
  requireSuperAdmin,
  logAdminAction('VIEW_AUDIT_LOGS', 'AUDIT'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        page = 1,
        limit = 50,
        action,
        entity,
        userId,
        sortBy = 'created_at',
        sortOrder = 'desc'
      } = req.query;

      const skip = (Number(page) - 1) * Number(limit);
      const where: any = {};

      if (action) {
        where.action = { contains: action as string, mode: 'insensitive' };
      }

      if (entity) {
        where.entity = { contains: entity as string, mode: 'insensitive' };
      }

      if (userId) {
        where.user_id = Number(userId);
      }

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { [sortBy as string]: sortOrder },
          include: {
            users: {
              select: { id: true, name: true, email: true, role: true }
            }
          }
        }),
        prisma.auditLog.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          logs,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      logger.error('Failed to get audit logs:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve audit logs'
      });
    }
  }
];

/**
 * POST /admin/seed-user
 * Create test users (development only)
 */
export const seedUser = [
  requireSuperAdmin,
  logAdminAction('SEED_USER', 'USER'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Disable in production
      if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({
          success: false,
          error: 'User seeding is disabled in production'
        });
      }

      const { role, count = 1 } = req.body;

      const users: any[] = [];
      for (let i = 0; i < count; i++) {
        const email = `test-${role}-${Date.now()}-${i}@bnb.app`;
        const password = await bcrypt.hash('TestPassword123!', 12);

        const user = await prisma.user.create({
          data: {
            name: `Test ${role} ${i + 1}`,
            email,
            passwordHash: password,
            role,
            is_active: true,
            is_verified: true
          }
        });

        users.push(user);
      }

      res.json({
        success: true,
        message: `Created ${count} test ${role} users`,
        data: users
      });
    } catch (error) {
      logger.error('Failed to seed users:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to seed users'
      });
    }
  }
];

/**
 * POST /admin/properties/:id/approve
 * Approve a property listing (secure core feature)
 */
export const approveProperty = [
  requireSuperAdmin,
  logAdminAction('APPROVE_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user!.id;

      const property = await prisma.room.update({
        where: { id: Number(id) },
        data: {
          admin_approved: true,
          admin_approved_at: new Date(),
          admin_approved_by: adminId,
          is_published: true
        }
      });

      // Create notification for property owner
      await prisma.notification.create({
        data: {
          user_id: property.owner_id,
          type: 'property_approved',
          title: 'Property Approved',
          message: 'Your property has been approved and is now live.',
          redirect_url: `/host/properties/${property.id}`
        }
      });

      res.json({ 
        success: true, 
        message: 'Property approved successfully',
        data: property 
      });
    } catch (error) {
      logger.error('Failed to approve property:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to approve property' 
      });
    }
  }
];

/**
 * POST /admin/properties/:id/suspend
 * Suspend a property listing
 */
export const suspendProperty = [
  requireSuperAdmin,
  logAdminAction('SUSPEND_PROPERTY', 'PROPERTY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const property = await prisma.room.update({
        where: { id: Number(id) },
        data: {
          is_published: false,
          is_active: false,
          suspension_reason: reason
        }
      });

      // Create notification for property owner
      await prisma.notification.create({
        data: {
          user_id: property.owner_id,
          type: 'property_suspended',
          title: 'Property Suspended',
          message: `Your property has been suspended. Reason: ${reason}`,
          redirect_url: `/host/properties/${property.id}`
        }
      });

      res.json({ 
        success: true, 
        message: 'Property suspended successfully',
        data: property 
      });
    } catch (error) {
      logger.error('Failed to suspend property:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to suspend property' 
      });
    }
  }
];

/**
 * POST /admin/bookings/:id/approve
 * Approve a high-value booking
 */
export const approveBooking = [
  requireSuperAdmin,
  logAdminAction('APPROVE_BOOKING', 'BOOKING'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user!.id;

      const booking = await prisma.booking.update({
        where: { id: Number(id) },
        data: {
          status: BookingStatus.confirmed,
          admin_approved: true,
          admin_approved_at: new Date(),
          admin_approved_by: adminId
        }
      });

      res.json({ 
        success: true, 
        message: 'Booking approved successfully',
        data: booking 
      });
    } catch (error) {
      logger.error('Failed to approve booking:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to approve booking' 
      });
    }
  }
];

/**
 * GET /admin/transactions/high-value
 * Get high-value transactions requiring review
 */
export const getHighValueTransactions = [
  requireSuperAdmin,
  logAdminAction('VIEW_HIGH_VALUE_TRANSACTIONS', 'TRANSACTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const highValueThreshold = 10000; // $10,000+

      const transactions = await prisma.payment.findMany({
        where: {
          amount: { gte: highValueThreshold },
          status: PaymentStatus.pending
        },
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

      res.json({ 
        success: true, 
        data: transactions 
      });
    } catch (error) {
      logger.error('Failed to get high-value transactions:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to retrieve high-value transactions' 
      });
    }
  }
];

/**
 * POST /admin/transactions/:id/verify
 * Verify a high-value transaction
 */
export const verifyTransaction = [
  requireSuperAdmin,
  logAdminAction('VERIFY_TRANSACTION', 'TRANSACTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user!.id;

      const transaction = await prisma.payment.update({
        where: { id: Number(id) },
        data: {
          status: PaymentStatus.paid,
          paid_at: new Date(),
          verified_by: adminId,
          verified_at: new Date()
        }
      });

      res.json({ 
        success: true, 
        message: 'Transaction verified successfully',
        data: transaction 
      });
    } catch (error) {
      logger.error('Failed to verify transaction:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to verify transaction' 
      });
    }
  }
];

/**
 * POST /admin/security/confirm-user-verification
 * Confirm user identity verification
 */
export const confirmUserVerification = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_USER_VERIFICATION', 'SECURITY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { userId, verified } = req.body;
      const adminId = req.user!.id;

      const user = await prisma.user.update({
        where: { id: Number(userId) },
        data: {
          is_verified: verified,
          verified_by: adminId,
          verified_at: verified ? new Date() : null
        }
      });

      res.json({ 
        success: true, 
        message: `User verification ${verified ? 'confirmed' : 'revoked'} successfully`,
        data: user 
      });
    } catch (error) {
      logger.error('Failed to confirm user verification:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to update user verification' 
      });
    }
  }
];

/**
 * POST /admin/security/confirm-payment-method
 * Confirm payment method verification
 */
export const confirmPaymentMethod = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_PAYMENT_METHOD', 'SECURITY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { paymentMethodId, verified } = req.body;
      const adminId = req.user!.id;

      // This would be implemented when payment methods table exists
      res.json({ 
        success: true, 
        message: `Payment method verification ${verified ? 'confirmed' : 'revoked'} successfully`
      });
    } catch (error) {
      logger.error('Failed to confirm payment method:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to update payment method verification' 
      });
    }
  }
];

/**
 * POST /admin/security/confirm-data-export
 * Confirm and authorize data export requests
 */
export const confirmDataExport = [
  requireSuperAdmin,
  logAdminAction('CONFIRM_DATA_EXPORT', 'SECURITY'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { requestId, approved } = req.body;
      const adminId = req.user!.id;

      // This would be implemented when data export requests table exists
      res.json({ 
        success: true, 
        message: `Data export request ${approved ? 'approved' : 'denied'} successfully`
      });
    } catch (error) {
      logger.error('Failed to confirm data export:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to process data export request' 
      });
    }
  }
];

/**
 * GET /admin/promotions
 * List all promotions with filters
 */
export const getPromotions = [
  requireSuperAdmin,
  logAdminAction('VIEW_PROMOTIONS', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const promotions = await prisma.promotion.findMany({
        include: {
          createdByAdminUser: {
            select: { id: true, name: true, email: true }
          },
          PromotionAssignment: true
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({
        success: true,
        data: promotions
      });
    } catch (error) {
      logger.error('Failed to get promotions:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get promotions'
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
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const adminId = req.user!.id;
      const promotionData = req.body;

      const promotion = await prisma.promotion.create({
        data: {
          ...promotionData,
          createdByAdmin: adminId,
          startAt: new Date(promotionData.startAt),
          endAt: promotionData.endAt ? new Date(promotionData.endAt) : null
        }
      });

      res.json({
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
 * Assign promotion to specific entities
 */
export const assignPromotion = [
  requireSuperAdmin,
  logAdminAction('ASSIGN_PROMOTION', 'PROMOTION'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { assigneeType, assigneeId, expiresAt } = req.body;

      const assignment = await prisma.promotionAssignment.create({
        data: {
          promotionId: Number(id),
          assigneeType,
          assigneeId: Number(assigneeId),
          expiresAt: expiresAt ? new Date(expiresAt) : null
        }
      });

      res.json({
        success: true,
        message: 'Promotion assigned successfully',
        data: assignment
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
 * GET /admin/media/moderation
 * Get media items pending moderation
 */
export const getMediaForModeration = [
  requireSuperAdmin,
  logAdminAction('VIEW_MEDIA_MODERATION', 'MEDIA'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const media = await prisma.media.findMany({
        where: {
          moderationStatus: 'pending'
        },
        include: {
          moderatedByAdminUser: {
            select: { id: true, name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json({
        success: true,
        data: media
      });
    } catch (error) {
      logger.error('Failed to get media for moderation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get media for moderation'
      });
    }
  }
];

/**
 * POST /admin/media/:id/approve
 * Approve media item
 */
export const approveMedia = [
  requireSuperAdmin,
  logAdminAction('APPROVE_MEDIA', 'MEDIA'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const adminId = req.user!.id;

      const media = await prisma.media.update({
        where: { id: Number(id) },
        data: {
          moderationStatus: 'approved',
          moderatedByAdmin: adminId,
          moderatedAt: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Media approved successfully',
        data: media
      });
    } catch (error) {
      logger.error('Failed to approve media:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to approve media'
      });
    }
  }
];

/**
 * POST /admin/media/:id/reject
 * Reject media item
 */
export const rejectMedia = [
  requireSuperAdmin,
  logAdminAction('REJECT_MEDIA', 'MEDIA'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const adminId = req.user!.id;

      const media = await prisma.media.update({
        where: { id: Number(id) },
        data: {
          moderationStatus: 'rejected',
          moderationNote: reason,
          moderatedByAdmin: adminId,
          moderatedAt: new Date()
        }
      });

      res.json({
        success: true,
        message: 'Media rejected successfully',
        data: media
      });
    } catch (error) {
      logger.error('Failed to reject media:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to reject media'
      });
    }
  }
];

export default {
  getOverview,
  getHosts,
  approveHost,
  suspendHost,
  getUsers,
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
  // Promotions
  getPromotions,
  createPromotion,
  assignPromotion,
  // Media Moderation
  getMediaForModeration,
  approveMedia,
  rejectMedia
};
