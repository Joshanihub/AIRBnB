/**
 * Super Admin Controller
 * Comprehensive admin management endpoints
 */

import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';

/**
 * Get comprehensive dashboard statistics
 */
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalHosts,
      totalProperties,
      totalBookings,
      activeSubscriptions,
      pendingApprovals,
      recentRevenue,
      securityAlerts
    ] = await Promise.all([
      // Total users
      prisma.user.count({
        where: { role: Role.CLIENT }
      }),
      
      // Total hosts
      prisma.user.count({
        where: { role: Role.HOST }
      }),
      
      // Total properties
      prisma.room.count(),
      
      // Total bookings
      prisma.booking.count(),
      
      // Active subscriptions
      prisma.subscription.count({
        where: {
          status: 'active',
          current_period_end: { gte: new Date() }
        }
      }),
      
      // Pending host approvals
      prisma.user.count({
        where: {
          role: Role.HOST,
          host_approved: false
        }
      }),
      
      // Recent revenue (last 30 days)
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          paid_at: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        },
        _sum: { amount: true }
      }),
      
      // Recent security alerts (failed logins)
      prisma.adminLoginAttempt.count({
        where: {
          success: false,
          attempted_at: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        }
      })
    ]);

    const stats = {
      totalUsers,
      totalHosts,
      totalProperties,
      totalBookings,
      activeSubscriptions,
      pendingApprovals,
      revenue: recentRevenue._sum.amount || 0,
      securityAlerts
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Failed to fetch dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

/**
 * Get recent admin activity
 */
export const getRecentActivity = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;

    const [recentLogins, recentBookings, recentRegistrations, recentSecurity] = await Promise.all([
      // Recent admin logins
      prisma.adminLoginAttempt.findMany({
        where: {
          attempted_at: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        },
        orderBy: { attempted_at: 'desc' },
        take: 10
      }),
      
      // Recent bookings
      prisma.booking.findMany({
        where: {
          created_at: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        },
        include: {
          users: { select: { name: true } },
          Room: { select: { name: true } }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      }),
      
      // Recent user registrations
      prisma.user.findMany({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 10
      }),
      
      // Recent security events
      prisma.auditLog.findMany({
        where: {
          created_at: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          },
          action: { in: ['LOGIN_FAILED', 'UNAUTHORIZED_ACCESS', 'SECURITY_VIOLATION'] }
        },
        include: {
          users: { select: { email: true } }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      })
    ]);

    // Combine and format activities
    const activities = [
      ...recentLogins.map(login => ({
        id: `login-${login.id}`,
        type: 'login' as const,
        description: `${login.success ? 'Successful' : 'Failed'} admin login attempt from ${login.ip_address}`,
        timestamp: login.attempted_at.toISOString(),
        severity: login.success ? 'low' : 'high'
      })),
      
      ...recentBookings.map(booking => ({
        id: `booking-${booking.id}`,
        type: 'booking' as const,
        description: `New booking: ${booking.users.name} booked ${booking.Room?.name || 'Unknown Property'}`,
        timestamp: booking.created_at.toISOString(),
        severity: 'medium'
      })),
      
      ...recentRegistrations.map(user => ({
        id: `user-${user.id}`,
        type: 'registration' as const,
        description: `New ${user.role.toLowerCase()} registration: ${user.name || user.email}`,
        timestamp: user.createdAt.toISOString(),
        severity: 'low'
      })),
      
      ...recentSecurity.map(log => ({
        id: `audit-${log.id}`,
        type: 'security' as const,
        description: `Security event: ${log.action} by ${log.users?.email || 'Unknown'}`,
        timestamp: log.created_at.toISOString(),
        severity: 'high'
      }))
    ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);

    res.json({
      success: true,
      data: activities
    });

  } catch (error) {
    logger.error('Failed to fetch recent activity:', error);
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
};

/**
 * Get all users with pagination and filtering
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      role = '',
      status = 'all'
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};

    // Role filter
    if (role && role !== 'all') {
      where.role = role;
    }

    // Status filter
    if (status === 'active') {
      where.is_active = true;
    } else if (status === 'inactive') {
      where.is_active = false;
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          is_active: true,
          is_verified: true,
          host_approved: true,
          createdAt: true,
          lastLoginAt: true,
          _count: {
            select: {
              Room: true,
              Booking: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take
      }),
      
      prisma.user.count({ where })
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    });

  } catch (error) {
    logger.error('Failed to fetch users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

/**
 * Get all properties with pagination and filtering
 */
export const getAllProperties = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status = 'all',
      ownerId
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {};

    // Status filter
    if (status === 'published') {
      where.is_published = true;
    } else if (status === 'draft') {
      where.is_published = false;
    }

    // Owner filter
    if (ownerId) {
      where.owner_id = parseInt(ownerId as string);
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [properties, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          },
          _count: {
            select: {
              Booking: true,
              RoomImage: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip,
        take
      }),
      
      prisma.room.count({ where })
    ]);

    res.json({
      success: true,
      data: properties,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        totalPages: Math.ceil(total / parseInt(limit as string))
      }
    });

  } catch (error) {
    logger.error('Failed to fetch properties:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
};

/**
 * Update user status or role
 */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { action, data } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let updatedUser;

    switch (action) {
      case 'activate':
        updatedUser = await prisma.user.update({
          where: { id: parseInt(id) },
          data: { is_active: true }
        });
        break;

      case 'deactivate':
        updatedUser = await prisma.user.update({
          where: { id: parseInt(id) },
          data: { is_active: false }
        });
        break;

      case 'approve_host':
        if (user.role !== Role.HOST) {
          return res.status(400).json({ error: 'User is not a host' });
        }
        updatedUser = await prisma.user.update({
          where: { id: parseInt(id) },
          data: {
            host_approved: true,
            host_approved_at: new Date(),
            host_approved_by: (req as any).user.id
          }
        });
        break;

      case 'change_role':
        if (!Object.values(Role).includes(data.role)) {
          return res.status(400).json({ error: 'Invalid role' });
        }
        updatedUser = await prisma.user.update({
          where: { id: parseInt(id) },
          data: { role: data.role }
        });
        break;

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        user_id: (req as any).user.id,
        action: 'ADMIN_UPDATE',
        entity: 'USER',
        entity_id: parseInt(id),
        old_values: { [action]: (user as any)[action] },
        new_values: { [action]: (updatedUser as any)[action] },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.json({
      success: true,
      data: updatedUser,
      message: `User ${action} completed successfully`
    });

  } catch (error) {
    logger.error('Failed to update user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

/**
 * Update property status
 */
export const updateProperty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { action, data } = req.body;

    const property = await prisma.room.findUnique({
      where: { id: parseInt(id) }
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    let updatedProperty;

    switch (action) {
      case 'publish':
        updatedProperty = await prisma.room.update({
          where: { id: parseInt(id) },
          data: {
            is_published: true,
            published_at: new Date()
          }
        });
        break;

      case 'unpublish':
        updatedProperty = await prisma.room.update({
          where: { id: parseInt(id) },
          data: { is_published: false }
        });
        break;

      case 'feature':
        updatedProperty = await prisma.room.update({
          where: { id: parseInt(id) },
          data: { is_spotlight: true }
        });
        break;

      case 'unfeature':
        updatedProperty = await prisma.room.update({
          where: { id: parseInt(id) },
          data: { is_spotlight: false }
        });
        break;

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        user_id: (req as any).user.id,
        action: 'ADMIN_UPDATE',
        entity: 'PROPERTY',
        entity_id: parseInt(id),
        old_values: { [action]: (property as any)[action] },
        new_values: { [action]: (updatedProperty as any)[action] },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.json({
      success: true,
      data: updatedProperty,
      message: `Property ${action} completed successfully`
    });

  } catch (error) {
    logger.error('Failed to update property:', error);
    res.status(500).json({ error: 'Failed to update property' });
  }
};

/**
 * Verify admin token
 */
export const verifyToken = async (req: Request, res: Response) => {
  try {
    // This is handled by the requireSuperAdmin middleware
    // If we reach here, the token is valid
    res.json({
      success: true,
      message: 'Token is valid'
    });

  } catch (error) {
    logger.error('Token verification failed:', error);
    res.status(500).json({ error: 'Token verification failed' });
  }
};

/**
 * Get all clients (users with role=CLIENT) with pagination and filtering
 */
export const getAllClients = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status = 'all'
    } = req.query;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const where: any = {
      role: Role.CLIENT
    };

    // Status filter
    if (status === 'active') {
      where.is_active = true;
    } else if (status === 'inactive') {
      where.is_active = false;
    }

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [clients, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          is_active: true,
          is_verified: true,
          createdAt: true,
          lastLoginAt: true,
          _count: {
            select: {
              Booking: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take
      }),
      
      prisma.user.count({ where })
    ]);

    res.json(clients);

  } catch (error) {
    logger.error('Failed to fetch clients:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
};

/**
 * Get specific client details
 */
export const getClientDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const client = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: Role.CLIENT
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        is_active: true,
        is_verified: true,
        createdAt: true,
        lastLoginAt: true,
        Booking: {
          include: {
            Room: {
              select: {
                id: true,
                name: true,
                address: true
              }
            }
          },
          orderBy: { created_at: 'desc' }
        }
      }
    });

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json(client);

  } catch (error) {
    logger.error('Failed to fetch client detail:', error);
    res.status(500).json({ error: 'Failed to fetch client detail' });
  }
};

/**
 * Create a new client
 */
export const createClient = async (req: Request, res: Response) => {
  try {
    const { name, email, phone } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const client = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        role: Role.CLIENT,
        is_active: true,
        is_verified: false,
        auth_provider: 'EMAIL'
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        is_active: true,
        is_verified: true,
        createdAt: true
      }
    });

    // Log the action
    await prisma.auditLog.create({
      data: {
        user_id: (req as any).user.id,
        action: 'ADMIN_CREATE',
        entity: 'USER',
        entity_id: client.id,
        new_values: { name, email, phone, role: Role.CLIENT },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.status(201).json(client);

  } catch (error) {
    logger.error('Failed to create client:', error);
    res.status(500).json({ error: 'Failed to create client' });
  }
};
