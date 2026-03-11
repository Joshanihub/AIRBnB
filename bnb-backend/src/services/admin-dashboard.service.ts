/**
 * Enhanced Admin Dashboard Service
 * Comprehensive platform management with advanced analytics and monitoring
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { cacheService } from './cache.service.js';
import { addDays, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';

export interface DashboardFilters {
  period?: 'today' | 'week' | 'month' | 'quarter' | 'year';
  startDate?: Date;
  endDate?: Date;
  timezone?: string;
}

export interface UserManagementFilters {
  role?: string;
  status?: 'active' | 'inactive' | 'suspended';
  verification?: 'verified' | 'unverified' | 'pending';
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PropertyManagementFilters {
  status?: 'published' | 'draft' | 'suspended' | 'flagged';
  hostId?: number;
  city?: string;
  country?: string;
  priceRange?: [number, number];
  ratingRange?: [number, number];
  search?: string;
  page?: number;
  limit?: number;
}

export interface BookingManagementFilters {
  status?: string;
  userId?: number;
  hostId?: number;
  propertyId?: number;
  startDate?: Date;
  endDate?: Date;
  paymentStatus?: string;
  page?: number;
  limit?: number;
}

export class AdminDashboardService {
  /**
   * Get comprehensive dashboard overview with real-time metrics
   */
  async getDashboardOverview(filters: DashboardFilters = {}) {
    try {
      const cacheKey = `admin:dashboard:${JSON.stringify(filters)}`;
      const cached = await cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const { period = 'month', startDate, endDate } = filters;
      const now = new Date();
      
      let dateStart: Date;
      let dateEnd: Date = endDate || now;
      
      if (startDate) {
        dateStart = startDate;
      } else {
        switch (period) {
          case 'today':
            dateStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            dateStart = startOfWeek(now);
            break;
          case 'month':
            dateStart = startOfMonth(now);
            break;
          case 'quarter':
            dateStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
            break;
          case 'year':
            dateStart = new Date(now.getFullYear(), 0, 1);
            break;
          default:
            dateStart = startOfMonth(now);
        }
      }

      // Execute all queries in parallel for better performance
      const [
        userMetrics,
        hostMetrics,
        propertyMetrics,
        bookingMetrics,
        revenueMetrics,
        supportMetrics,
        securityMetrics,
        growthMetrics,
        performanceMetrics
      ] = await Promise.all([
        this.getUserMetrics(dateStart, dateEnd),
        this.getHostMetrics(dateStart, dateEnd),
        this.getPropertyMetrics(dateStart, dateEnd),
        this.getBookingMetrics(dateStart, dateEnd),
        this.getRevenueMetrics(dateStart, dateEnd),
        this.getSupportMetrics(dateStart, dateEnd),
        this.getSecurityMetrics(dateStart, dateEnd),
        this.getGrowthMetrics(dateStart, dateEnd),
        this.getPerformanceMetrics(dateStart, dateEnd)
      ]);

      const overview = {
        period,
        dateRange: {
          start: dateStart.toISOString(),
          end: dateEnd.toISOString()
        },
        users: userMetrics,
        hosts: hostMetrics,
        properties: propertyMetrics,
        bookings: bookingMetrics,
        revenue: revenueMetrics,
        support: supportMetrics,
        security: securityMetrics,
        growth: growthMetrics,
        performance: performanceMetrics,
        lastUpdated: new Date().toISOString()
      };

      // Cache for 5 minutes
      await cacheService.set(cacheKey, JSON.stringify(overview), 300);
      
      return overview;
    } catch (error) {
      logger.error('Failed to get dashboard overview', {
        error: (error as Error).message,
        filters
      });
      throw error;
    }
  }

  /**
   * Get user management data with advanced filtering
   */
  async getUserManagement(filters: UserManagementFilters = {}) {
    try {
      const {
        role,
        status,
        verification,
        search,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = filters;

      const skip = (page - 1) * limit;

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
      } else if (status === 'suspended') {
        where.is_active = false;
        where.suspended_at = { not: null };
      }

      // Verification filter
      if (verification === 'verified') {
        where.is_verified = true;
      } else if (verification === 'unverified') {
        where.is_verified = false;
      } else if (verification === 'pending') {
        where.is_verified = false;
        where.host_approved = false;
      }

      // Search filter
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { business_name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } }
        ];
      }

      const [users, total, stats] = await Promise.all([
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
            host_approved: true,
            createdAt: true,
            lastLoginAt: true,
            business_name: true,
            profile_picture_url: true,
            trust_score: true,
            _count: {
              select: {
                Room: true,
                Booking: true,
                Review: true
              }
            }
          },
          orderBy: { [sortBy]: sortOrder },
          skip,
          take: limit
        }),
        prisma.user.count({ where }),
        this.getUserStats(where)
      ]);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        stats,
        filters
      };
    } catch (error) {
      logger.error('Failed to get user management data', {
        error: (error as Error).message,
        filters
      });
      throw error;
    }
  }

  /**
   * Get property management data
   */
  async getPropertyManagement(filters: PropertyManagementFilters = {}) {
    try {
      const {
        status,
        hostId,
        city,
        country,
        priceRange,
        ratingRange,
        search,
        page = 1,
        limit = 20
      } = filters;

      const skip = (page - 1) * limit;

      const where: any = {};

      // Status filter
      if (status === 'published') {
        where.is_published = true;
        where.is_active = true;
      } else if (status === 'draft') {
        where.is_published = false;
      } else if (status === 'suspended') {
        where.is_active = false;
      } else if (status === 'flagged') {
        where.flagged = true;
      }

      // Host filter
      if (hostId) {
        where.owner_id = hostId;
      }

      // Location filters
      if (city) {
        where.city = { contains: city, mode: 'insensitive' };
      }
      if (country) {
        where.country = { contains: country, mode: 'insensitive' };
      }

      // Price range filter
      if (priceRange) {
        where.price_per_night = {
          gte: priceRange[0],
          lte: priceRange[1]
        };
      }

      // Rating range filter
      if (ratingRange) {
        where.avg_rating = {
          gte: ratingRange[0],
          lte: ratingRange[1]
        };
      }

      // Search filter
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { address: { contains: search, mode: 'insensitive' } }
        ];
      }

      const [properties, total, stats] = await Promise.all([
        prisma.room.findMany({
          where,
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                is_verified: true,
                trust_score: true
              }
            },
            RoomImage: {
              take: 1,
              select: { url: true }
            },
            _count: {
              select: {
                Booking: true,
                Review: true,
                RoomImage: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          skip,
          take: limit
        }),
        prisma.room.count({ where }),
        this.getPropertyStats(where)
      ]);

      return {
        properties,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        stats,
        filters
      };
    } catch (error) {
      logger.error('Failed to get property management data', {
        error: (error as Error).message,
        filters
      });
      throw error;
    }
  }

  /**
   * Get booking management data
   */
  async getBookingManagement(filters: BookingManagementFilters = {}) {
    try {
      const {
        status,
        userId,
        hostId,
        propertyId,
        startDate,
        endDate,
        paymentStatus,
        page = 1,
        limit = 20
      } = filters;

      const skip = (page - 1) * limit;

      const where: any = {};

      // Status filter
      if (status) {
        where.status = status;
      }

      // User filters
      if (userId) {
        where.user_id = userId;
      }
      if (hostId) {
        where.Room = { owner_id: hostId };
      }
      if (propertyId) {
        where.room_id = propertyId;
      }

      // Date range filter
      if (startDate || endDate) {
        where.created_at = {};
        if (startDate) {
          where.created_at.gte = startDate;
        }
        if (endDate) {
          where.created_at.lte = endDate;
        }
      }

      // Payment status filter
      if (paymentStatus) {
        where.Payment = { status: paymentStatus };
      }

      const [bookings, total, stats] = await Promise.all([
        prisma.booking.findMany({
          where,
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true
              }
            },
            Room: {
              select: {
                id: true,
                name: true,
                address: true,
                price_per_night: true,
                users: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            },
            Payment: {
              select: {
                id: true,
                amount: true,
                status: true,
                created_at: true,
                paid_at: true
              }
            },
            Review: {
              select: {
                id: true,
                rating: true,
                comment: true,
                created_at: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          skip,
          take: limit
        }),
        prisma.booking.count({ where }),
        this.getBookingStats(where)
      ]);

      return {
        bookings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        stats,
        filters
      };
    } catch (error) {
      logger.error('Failed to get booking management data', {
        error: (error as Error).message,
        filters
      });
      throw error;
    }
  }

  /**
   * Get system health and performance metrics
   */
  async getSystemHealth() {
    try {
      const cacheKey = 'admin:system:health';
      const cached = await cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const [
        databaseStats,
        cacheStats,
        apiStats,
        errorStats,
        activeConnections,
        recentPerformance
      ] = await Promise.all([
        this.getDatabaseStats(),
        this.getCacheStats(),
        this.getApiStats(),
        this.getErrorStats(),
        this.getActiveConnections(),
        this.getRecentPerformance()
      ]);

      const health = {
        status: 'healthy', // healthy, warning, critical
        timestamp: new Date().toISOString(),
        database: databaseStats,
        cache: cacheStats,
        api: apiStats,
        errors: errorStats,
        connections: activeConnections,
        performance: recentPerformance,
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.env.npm_package_version || '1.0.0'
      };

      // Determine overall health status
      if (databaseStats.connections > 80 || errorStats.errorRate > 5) {
        health.status = 'warning';
      }
      if (databaseStats.connections > 95 || errorStats.errorRate > 10) {
        health.status = 'critical';
      }

      // Cache for 1 minute
      await cacheService.set(cacheKey, JSON.stringify(health), 60);
      
      return health;
    } catch (error) {
      logger.error('Failed to get system health', {
        error: (error as Error).message
      });
      throw error;
    }
  }

  /**
   * Get recent platform activity
   */
  async getRecentActivity(limit = 50) {
    try {
      const cacheKey = `admin:activity:${limit}`;
      const cached = await cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const activities = await prisma.auditLog.findMany({
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        }
      });

      const formattedActivities = activities.map(activity => ({
        id: activity.id,
        action: activity.action,
        entity: activity.entity,
        entityId: activity.entity_id,
        actor: {
          id: activity.users?.id,
          name: activity.users?.name || activity.users?.email,
          role: activity.users?.role
        },
        metadata: activity.new_values,
        ipAddress: activity.ip_address,
        userAgent: activity.user_agent,
        timestamp: activity.created_at,
        severity: this.getActivitySeverity(activity.action)
      }));

      // Cache for 2 minutes
      await cacheService.set(cacheKey, JSON.stringify(formattedActivities), 120);
      
      return formattedActivities;
    } catch (error) {
      logger.error('Failed to get recent activity', {
        error: (error as Error).message
      });
      throw error;
    }
  }

  // Private helper methods
  private async getUserMetrics(startDate: Date, endDate: Date) {
    const [
      totalUsers,
      activeUsers,
      newUsers,
      userGrowth,
      usersByRole,
      topUsers
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { is_active: true } }),
      prisma.user.count({
        where: { createdAt: { gte: startDate, lte: endDate } }
      }),
      this.calculateGrowthRate('users', startDate, endDate),
      prisma.user.groupBy({
        by: ['role'],
        _count: true
      }),
      prisma.user.findMany({
        where: { is_active: true },
        orderBy: { _count: { Booking: 'desc' } },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          _count: { select: { Booking: true } }
        }
      })
    ]);

    return {
      total: totalUsers,
      active: activeUsers,
      new: newUsers,
      growth: userGrowth,
      byRole: usersByRole.reduce((acc, item) => {
        acc[item.role] = item._count;
        return acc;
      }, {} as Record<string, number>),
      top: topUsers
    };
  }

  private async getHostMetrics(startDate: Date, endDate: Date) {
    const [
      totalHosts,
      verifiedHosts,
      pendingHosts,
      newHosts,
      hostGrowth,
      topHosts
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'HOST' } }),
      prisma.user.count({ where: { role: 'HOST', is_verified: true } }),
      prisma.user.count({ where: { role: 'HOST', host_approved: false } }),
      prisma.user.count({
        where: {
          role: 'HOST',
          createdAt: { gte: startDate, lte: endDate }
        }
      }),
      this.calculateGrowthRate('hosts', startDate, endDate),
      prisma.user.findMany({
        where: { role: 'HOST', is_verified: true },
        include: {
          _count: { select: { Room: true, Booking: true } }
        },
        orderBy: { _count: { Room: 'desc' } },
        take: 5
      })
    ]);

    return {
      total: totalHosts,
      verified: verifiedHosts,
      pending: pendingHosts,
      new: newHosts,
      growth: hostGrowth,
      verificationRate: totalHosts > 0 ? (verifiedHosts / totalHosts * 100).toFixed(1) : '0',
      top: topHosts
    };
  }

  private async getPropertyMetrics(startDate: Date, endDate: Date) {
    const [
      totalProperties,
      publishedProperties,
      newProperties,
      propertyGrowth,
      propertiesByType,
      topProperties
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { is_published: true } }),
      prisma.room.count({
        where: { created_at: { gte: startDate, lte: endDate } }
      }),
      this.calculateGrowthRate('properties', startDate, endDate),
      prisma.room.groupBy({
        by: ['category'],
        _count: true,
        where: { is_published: true }
      }),
      prisma.room.findMany({
        where: { is_published: true },
        include: {
          _count: { select: { Booking: true, Review: true } }
        },
        orderBy: { _count: { Booking: 'desc' } },
        take: 5
      })
    ]);

    return {
      total: totalProperties,
      published: publishedProperties,
      new: newProperties,
      growth: propertyGrowth,
      publishRate: totalProperties > 0 ? (publishedProperties / totalProperties * 100).toFixed(1) : '0',
      byType: propertiesByType.reduce((acc, item) => {
        acc[item.category] = item._count;
        return acc;
      }, {} as Record<string, number>),
      top: topProperties
    };
  }

  private async getBookingMetrics(startDate: Date, endDate: Date) {
    const [
      totalBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      bookingGrowth,
      bookingsByStatus,
      recentBookings
    ] = await Promise.all([
      prisma.booking.count({
        where: { created_at: { gte: startDate, lte: endDate } }
      }),
      prisma.booking.count({
        where: {
          status: 'confirmed',
          created_at: { gte: startDate, lte: endDate }
        }
      }),
      prisma.booking.count({
        where: {
          status: 'checked_out',
          created_at: { gte: startDate, lte: endDate }
        }
      }),
      prisma.booking.count({
        where: {
          status: 'cancelled',
          created_at: { gte: startDate, lte: endDate }
        }
      }),
      this.calculateGrowthRate('bookings', startDate, endDate),
      prisma.booking.groupBy({
        by: ['status'],
        _count: true,
        where: { created_at: { gte: startDate, lte: endDate } }
      }),
      prisma.booking.findMany({
        where: { created_at: { gte: startDate, lte: endDate } },
        include: {
          users: { select: { name: true } },
          Room: { select: { name: true } }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      })
    ]);

    return {
      total: totalBookings,
      confirmed: confirmedBookings,
      completed: completedBookings,
      cancelled: cancelledBookings,
      growth: bookingGrowth,
      confirmationRate: totalBookings > 0 ? (confirmedBookings / totalBookings * 100).toFixed(1) : '0',
      cancellationRate: totalBookings > 0 ? (cancelledBookings / totalBookings * 100).toFixed(1) : '0',
      byStatus: bookingsByStatus.reduce((acc, item) => {
        acc[item.status] = item._count;
        return acc;
      }, {} as Record<string, number>),
      recent: recentBookings
    };
  }

  private async getRevenueMetrics(startDate: Date, endDate: Date) {
    const [
      totalRevenue,
      platformRevenue,
      hostRevenue,
      revenueGrowth,
      revenueByMethod,
      recentTransactions
    ] = await Promise.all([
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        },
        _sum: { amount: true },
        _count: true
      }),
      // Platform revenue (15% fee)
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        },
        _sum: { amount: true }
      }).then(result => (result._sum.amount || 0) * 0.15),
      // Host revenue
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        },
        _sum: { amount: true }
      }).then(result => (result._sum.amount || 0) * 0.85),
      this.calculateGrowthRate('revenue', startDate, endDate),
      prisma.payment.groupBy({
        by: ['provider'],
        _count: true,
        _sum: { amount: true },
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        }
      }),
      prisma.payment.findMany({
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        },
        include: {
          Booking: {
            select: {
              id: true,
              users: { select: { name: true } },
              Room: { select: { name: true } }
            }
          }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      })
    ]);

    return {
      total: totalRevenue._sum.amount || 0,
      platform: platformRevenue,
      host: hostRevenue,
      growth: revenueGrowth,
      averageTransaction: totalRevenue._count > 0 ? (totalRevenue._sum.amount || 0) / totalRevenue._count : 0,
      byMethod: revenueByMethod.reduce((acc, item) => {
        acc[item.provider] = {
          count: item._count,
          amount: item._sum.amount || 0
        };
        return acc;
      }, {} as Record<string, { count: number; amount: number }>),
      recent: recentTransactions
    };
  }

  private async getSupportMetrics(startDate: Date, endDate: Date) {
    // Placeholder for support metrics - would integrate with support system
    return {
      openTickets: 0,
      resolvedTickets: 0,
      averageResponseTime: '2 hours',
      satisfactionScore: 4.5
    };
  }

  private async getSecurityMetrics(startDate: Date, endDate: Date) {
    const [
      failedLogins,
      suspiciousActivity,
      blockedAttempts,
      securityAlerts
    ] = await Promise.all([
      prisma.adminLoginAttempt.count({
        where: {
          success: false,
          attempted_at: { gte: startDate, lte: endDate }
        }
      }),
      // Placeholder for suspicious activity detection
      0,
      // Placeholder for blocked attempts
      0,
      // Placeholder for security alerts
      0
    ]);

    return {
      failedLogins,
      suspiciousActivity,
      blockedAttempts,
      securityAlerts,
      riskLevel: failedLogins > 100 ? 'high' : failedLogins > 50 ? 'medium' : 'low'
    };
  }

  private async getGrowthMetrics(startDate: Date, endDate: Date) {
    const previousPeriod = {
      start: subDays(startDate, (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
      end: subDays(endDate, (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    };

    const [
      currentUsers,
      previousUsers,
      currentBookings,
      previousBookings,
      currentRevenue,
      previousRevenue
    ] = await Promise.all([
      prisma.user.count({ where: { createdAt: { gte: startDate, lte: endDate } } }),
      prisma.user.count({ where: { createdAt: { gte: previousPeriod.start, lte: previousPeriod.end } } }),
      prisma.booking.count({ where: { created_at: { gte: startDate, lte: endDate } } }),
      prisma.booking.count({ where: { created_at: { gte: previousPeriod.start, lte: previousPeriod.end } } }),
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: startDate, lte: endDate }
        },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: previousPeriod.start, lte: previousPeriod.end }
        },
        _sum: { amount: true }
      })
    ]);

    return {
      userGrowth: this.calculatePercentageGrowth(currentUsers, previousUsers),
      bookingGrowth: this.calculatePercentageGrowth(currentBookings, previousBookings),
      revenueGrowth: this.calculatePercentageGrowth(
        currentRevenue._sum.amount || 0,
        previousRevenue._sum.amount || 0
      )
    };
  }

  private async getPerformanceMetrics(startDate: Date, endDate: Date) {
    // Placeholder for performance metrics
    return {
      averageResponseTime: 120, // ms
      uptime: 99.9, // %
      errorRate: 0.1, // %
      throughput: 1000 // requests/minute
    };
  }

  private async getUserStats(where: any) {
    const [total, active, verified, suspended] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.count({ where: { ...where, is_active: true } }),
      prisma.user.count({ where: { ...where, is_verified: true } }),
      prisma.user.count({ where: { ...where, is_active: false, suspended_at: { not: null } } })
    ]);

    return { total, active, verified, suspended };
  }

  private async getPropertyStats(where: any) {
    const [total, published, draft, suspended] = await Promise.all([
      prisma.room.count({ where }),
      prisma.room.count({ where: { ...where, is_published: true } }),
      prisma.room.count({ where: { ...where, is_published: false } }),
      prisma.room.count({ where: { ...where, is_active: false } })
    ]);

    return { total, published, draft, suspended };
  }

  private async getBookingStats(where: any) {
    const [total, confirmed, completed, cancelled] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.count({ where: { ...where, status: 'confirmed' } }),
      prisma.booking.count({ where: { ...where, status: 'checked_out' } }),
      prisma.booking.count({ where: { ...where, status: 'cancelled' } })
    ]);

    return { total, confirmed, completed, cancelled };
  }

  private async getDatabaseStats() {
    // Placeholder for database stats
    return {
      connections: 25,
      maxConnections: 100,
      queryTime: 45, // ms
      size: '2.5GB'
    };
  }

  private async getCacheStats() {
    // Placeholder for cache stats
    return {
      hitRate: 85, // %
      memoryUsage: '512MB',
      keys: 10000,
      evictions: 50
    };
  }

  private async getApiStats() {
    // Placeholder for API stats
    return {
      requestsPerMinute: 500,
      averageResponseTime: 120, // ms
      errorRate: 0.1 // %
    };
  }

  private async getErrorStats() {
    // Placeholder for error stats
    return {
      totalErrors: 10,
      errorRate: 0.1, // %
      topErrors: [
        { message: 'Database timeout', count: 3 },
        { message: 'Validation error', count: 2 }
      ]
    };
  }

  private async getActiveConnections() {
    // Placeholder for active connections
    return {
      websocket: 150,
      database: 25,
      cache: 10
    };
  }

  private async getRecentPerformance() {
    // Placeholder for recent performance data
    return {
      responseTime: [
        { timestamp: new Date(Date.now() - 3600000), value: 120 },
        { timestamp: new Date(Date.now() - 1800000), value: 115 },
        { timestamp: new Date(), value: 110 }
      ],
      throughput: [
        { timestamp: new Date(Date.now() - 3600000), value: 1000 },
        { timestamp: new Date(Date.now() - 1800000), value: 950 },
        { timestamp: new Date(), value: 900 }
      ]
    };
  }

  private getActivitySeverity(action: string): 'low' | 'medium' | 'high' | 'critical' {
    const severityMap: Record<string, 'low' | 'medium' | 'high' | 'critical'> = {
      'LOGIN': 'low',
      'LOGOUT': 'low',
      'VIEW': 'low',
      'CREATE': 'medium',
      'UPDATE': 'medium',
      'DELETE': 'high',
      'BAN': 'critical',
      'SUSPEND': 'high',
      'SECURITY_VIOLATION': 'critical'
    };

    return severityMap[action] || 'medium';
  }

  private async calculateGrowthRate(entity: string, startDate: Date, endDate: Date): string {
    const previousPeriod = {
      start: subDays(startDate, (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
      end: subDays(endDate, (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    };

    let current = 0;
    let previous = 0;

    switch (entity) {
      case 'users':
        [current, previous] = await Promise.all([
          prisma.user.count({ where: { createdAt: { gte: startDate, lte: endDate } } }),
          prisma.user.count({ where: { createdAt: { gte: previousPeriod.start, lte: previousPeriod.end } } })
        ]);
        break;
      case 'hosts':
        [current, previous] = await Promise.all([
          prisma.user.count({
            where: {
              role: 'HOST',
              createdAt: { gte: startDate, lte: endDate }
            }
          }),
          prisma.user.count({
            where: {
              role: 'HOST',
              createdAt: { gte: previousPeriod.start, lte: previousPeriod.end }
            }
          })
        ]);
        break;
      case 'properties':
        [current, previous] = await Promise.all([
          prisma.room.count({ where: { created_at: { gte: startDate, lte: endDate } } }),
          prisma.room.count({ where: { created_at: { gte: previousPeriod.start, lte: previousPeriod.end } } })
        ]);
        break;
      case 'bookings':
        [current, previous] = await Promise.all([
          prisma.booking.count({ where: { created_at: { gte: startDate, lte: endDate } } }),
          prisma.booking.count({ where: { created_at: { gte: previousPeriod.start, lte: previousPeriod.end } } })
        ]);
        break;
      case 'revenue':
        [current, previous] = await Promise.all([
          prisma.payment.aggregate({
            where: {
              status: 'paid',
              created_at: { gte: startDate, lte: endDate }
            },
            _sum: { amount: true }
          }),
          prisma.payment.aggregate({
            where: {
              status: 'paid',
              created_at: { gte: previousPeriod.start, lte: previousPeriod.end }
            },
            _sum: { amount: true }
          })
        ]);
        current = (current as any)._sum.amount || 0;
        previous = (previous as any)._sum.amount || 0;
        break;
    }

    return this.calculatePercentageGrowth(current, previous);
  }

  private calculatePercentageGrowth(current: number, previous: number): string {
    if (previous === 0) {
      return current > 0 ? '+100' : '0';
    }
    const growth = ((current - previous) / previous) * 100;
    return `${growth > 0 ? '+' : ''}${growth.toFixed(1)}`;
  }
}

const adminDashboardServiceInstance = new AdminDashboardService();
export default adminDashboardServiceInstance;
