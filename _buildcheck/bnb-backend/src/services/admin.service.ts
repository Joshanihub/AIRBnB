/**
 * Admin Service
 * Platform-wide management for SUPER_ADMIN users
 * Handles user management, host verification, property approval, analytics
 */

import { PrismaClient, Role as UserRole, BookingStatus, PaymentStatus } from '@prisma/client';
import { NotificationService } from './notification.service.js';
import { AuditService } from './audit.service.js';
import { addDays, subDays, startOfMonth, endOfMonth } from 'date-fns';

const prisma = new PrismaClient();

export class AdminService {
  private notificationService = new NotificationService();
  private auditService = new AuditService();

  /**
   * Get platform overview/dashboard metrics
   */
  async getPlatformOverview(period: 'today' | 'week' | 'month' | 'year' = 'month') {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = subDays(now, 7);
        break;
      case 'month':
        startDate = startOfMonth(now);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const [
      totalUsers,
      activeUsers,
      totalHosts,
      verifiedHosts,
      pendingHosts,
      totalProperties,
      publishedProperties,
      pendingProperties,
      totalBookings,
      confirmedBookings,
      totalRevenue,
      platformRevenue,
      newUsersToday,
      newPropertiesToday,
      recentActivity
    ] = await Promise.all([
      // User metrics
      prisma.user.count(),
      prisma.user.count({ where: { is_active: true } }),

      // Host metrics (users with HOST role)
      prisma.user.count({ where: { role: UserRole.HOST } }),
      prisma.user.count({ where: { role: UserRole.HOST, is_verified: true } }),
      prisma.user.count({ where: { role: UserRole.HOST, host_approved: false } }),

      // Property metrics (rooms)
      prisma.room.count(),
      prisma.room.count({ where: { is_published: true } }),
      prisma.room.count({ where: { is_published: false, is_active: true } }),

      // Booking metrics
      prisma.booking.count({ where: { created_at: { gte: startDate } } }),
      prisma.booking.count({
        where: {
          status: BookingStatus.confirmed,
          created_at: { gte: startDate }
        }
      }),

      // Revenue metrics
      prisma.payment.aggregate({
        where: {
          status: PaymentStatus.paid,
          created_at: { gte: startDate }
        },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: {
          status: PaymentStatus.paid,
          created_at: { gte: startDate }
        },
        _sum: { amount: true }
      }),

      // Growth metrics
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate())
          }
        }
      }),
      prisma.room.count({
        where: {
          created_at: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate())
          }
        }
      }),

      // Recent activity
      prisma.auditLog.findMany({
        take: 20,
        orderBy: { created_at: 'desc' },
        include: {
          users: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true
            }
          }
        }
      })
    ]);

    const platformFeePercentage = 0.15;
    const platformEarnings = (totalRevenue._sum.amount || 0) * platformFeePercentage;

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        newToday: newUsersToday,
        growth: newUsersToday > 0 ? '+' + newUsersToday : '0'
      },
      hosts: {
        total: totalHosts,
        verified: verifiedHosts,
        pending: pendingHosts,
        verificationRate: totalHosts > 0 ? (verifiedHosts / totalHosts * 100).toFixed(1) : '0'
      },
      properties: {
        total: totalProperties,
        published: publishedProperties,
        pending: pendingProperties,
        newToday: newPropertiesToday
      },
      bookings: {
        total: totalBookings,
        confirmed: confirmedBookings,
        confirmationRate: totalBookings > 0 ? (confirmedBookings / totalBookings * 100).toFixed(1) : '0'
      },
      revenue: {
        total: totalRevenue._sum.amount || 0,
        platform: platformEarnings,
        hosts: (totalRevenue._sum.amount || 0) - platformEarnings,
        period
      },
      recentActivity: recentActivity.map(log => ({
        id: log.id,
        action: log.action,
        entity: log.entity,
        entityId: log.entity_id,
        actor: {
          name: log.users?.name || log.users?.email || 'Unknown',
          role: log.users?.role
        },
        timestamp: log.created_at
      }))
    };
  }

  /**
   * Get all users with filters and pagination
   */
  async getUsers(filters: {
    role?: UserRole;
    isActive?: boolean;
    isVerified?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const {
      role,
      isActive,
      isVerified,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = filters;

    const skip = (page - 1) * limit;

    const where = {
      ...(role && { role }),
      ...(isActive !== undefined && { isActive }),
      ...(isVerified !== undefined && { isVerified }),
      ...(search && {
        OR: [
          { email: { contains: search, mode: 'insensitive' as const } },
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
          { phone: { contains: search } }
        ]
      })
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          phone: true,
          name: true,
          role: true,
          auth_provider: true,
          is_active: true,
          is_verified: true,
          // phone_verified field doesn't exist in schema
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: {
          [sortBy]: sortOrder
        },
        skip,
        take: limit
      }),
      prisma.user.count({ where })
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get all hosts with filters
   */
  async getHosts(filters: {
    verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
    subscriptionPlan?: string;
    isSuspended?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      verificationStatus,
      subscriptionPlan,
      isSuspended,
      search,
      page = 1,
      limit = 20
    } = filters;

    const skip = (page - 1) * limit;

    const where = {
      ...(verificationStatus && { verificationStatus }),
      ...(subscriptionPlan && { subscriptionPlan }),
      ...(isSuspended !== undefined && { isSuspended }),
      ...(search && {
        OR: [
          { user: { email: { contains: search, mode: 'insensitive' as const } } },
          { user: { firstName: { contains: search, mode: 'insensitive' as const } } },
          { user: { lastName: { contains: search, mode: 'insensitive' as const } } },
          { businessName: { contains: search, mode: 'insensitive' as const } }
        ]
      })
    };

    const [hosts, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          role: UserRole.HOST,
          ...(verificationStatus && { is_verified: verificationStatus === 'VERIFIED' }),
          ...(isSuspended !== undefined && { is_active: !isSuspended }),
          ...(search && {
            OR: [
              { email: { contains: search, mode: 'insensitive' as const } },
              { name: { contains: search, mode: 'insensitive' as const } },
              { business_name: { contains: search, mode: 'insensitive' as const } }
            ]
          })
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.user.count({ 
        where: {
          role: UserRole.HOST,
          ...(verificationStatus && { is_verified: verificationStatus === 'VERIFIED' }),
          ...(isSuspended !== undefined && { is_active: !isSuspended }),
          ...(search && {
            OR: [
              { email: { contains: search, mode: 'insensitive' as const } },
              { name: { contains: search, mode: 'insensitive' as const } },
              { business_name: { contains: search, mode: 'insensitive' as const } }
            ]
          })
        }
      })
    ]);

    return {
      hosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Verify host
   */
  async verifyHost(hostId: number, adminId: number, notes?: string) {
    const host = await prisma.user.findFirst({
      where: { id: hostId, role: UserRole.HOST },
      include: {
        // No additional includes needed
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    if (host.is_verified) {
      throw new Error('Host is already verified');
    }

    const verified = await prisma.user.update({
      where: { id: hostId },
      data: {
        is_verified: true,
        host_approved: true,
        host_approved_at: new Date(),
        host_approved_by: adminId
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: hostId.toString(),
      type: 'PROPERTY_APPROVED',
      title: 'Host Verification Approved',
      message: 'Your host profile has been verified! You can now create properties.',
      actionUrl: '/host/properties'
    });

    // Log verification
    await this.auditService.log({
      actorId: adminId.toString(),
      actorRole: UserRole.SUPER_ADMIN,
      action: 'VERIFY',
      targetType: 'user',
      targetId: hostId.toString(),
      metadata: { notes },
      ipAddress: '',
      userAgent: ''
    });

    return verified;
  }

  /**
   * Reject host verification
   */
  async rejectHost(hostId: number, adminId: number, reason: string) {
    const host = await prisma.user.findFirst({
      where: { id: hostId, role: UserRole.HOST },
      include: {
        // No additional includes needed
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    const rejected = await prisma.user.update({
      where: { id: hostId },
      data: {
        is_verified: false,
        host_approved: false,
        host_approved_by: adminId
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: hostId.toString(),
      type: 'PROPERTY_REJECTED',
      title: 'Host Verification Rejected',
      message: `Your host verification was rejected. Reason: ${reason}`,
      actionUrl: '/host/profile'
    });

    // Log rejection
    await this.auditService.log({
      actorId: adminId.toString(),
      actorRole: UserRole.SUPER_ADMIN,
      action: 'REJECT',
      targetType: 'user',
      targetId: hostId.toString(),
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return rejected;
  }

  /**
   * Suspend/unsuspend host
   */
  async toggleHostSuspension(
    hostId: number,
    adminId: number,
    suspend: boolean,
    reason?: string
  ) {
    const host = await prisma.user.findFirst({
      where: { id: hostId, role: UserRole.HOST },
      include: {
        // No additional includes needed
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    await prisma.$transaction(async (tx) => {
      // Update host
      await tx.user.update({
        where: { id: hostId },
        data: {
          is_active: !suspend
        }
      });

      // If suspending, also suspend all properties
      if (suspend) {
        await tx.room.updateMany({
          where: {
            owner_id: hostId,
            is_published: true
          },
          data: {
            is_published: false
          }
        });
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: hostId.toString(),
      type: 'PROPERTY_REJECTED',
      title: suspend ? 'Account Suspended' : 'Account Reinstated',
      message: suspend
        ? `Your account has been suspended. Reason: ${reason}`
        : 'Your account has been reinstated and is now active.',
      actionUrl: '/host/dashboard'
    });

    // Log action
    await this.auditService.log({
      actorId: adminId.toString(),
      actorRole: UserRole.SUPER_ADMIN,
      action: suspend ? 'SUSPEND' : 'RESTORE',
      targetType: 'user',
      targetId: hostId.toString(),
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return { suspended: suspend, affectedProperties: 0 };
  }

  /**
   * Get all properties with admin filters
   */
  async getProperties(filters: {
    status?: 'published' | 'draft' | 'suspended';
    isFeatured?: boolean;
    hostId?: number;
    city?: string;
    country?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      status,
      isFeatured,
      hostId,
      city,
      country,
      search,
      page = 1,
      limit = 20
    } = filters;

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { is_published: status === 'published' }),
      ...(isFeatured !== undefined && { is_spotlight: isFeatured }),
      ...(hostId && { owner_id: hostId }),
      ...(city && { address: { contains: city, mode: 'insensitive' as const } }),
      ...(country && { address: { contains: country, mode: 'insensitive' as const } }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
          { address: { contains: search, mode: 'insensitive' as const } }
        ]
      })
    };

    const [properties, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          _count: {
            select: {
              Booking: true,
              Review: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    return {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get all bookings with admin filters
   */
  async getBookings(filters: {
    status?: BookingStatus;
    userId?: string;
    hostId?: string;
    propertyId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const {
      status,
      userId,
      hostId,
      propertyId,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = filters;

    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(userId && { userId }),
      ...(hostId && { hostId }),
      ...(propertyId && { propertyId }),
      ...(startDate || endDate ? {
        createdAt: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate })
        }
      } : {})
    };

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          Room: {
            select: {
              id: true,
              name: true,
              address: true
            }
          },
          users: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          Payment: {
            select: {
              id: true,
              amount: true,
              status: true,
              created_at: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.booking.count({ where })
    ]);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get payment analytics
   */
  async getPaymentAnalytics(filters: {
    startDate?: Date;
    endDate?: Date;
    groupBy?: 'day' | 'week' | 'month';
  }) {
    const { startDate, endDate, groupBy = 'day' } = filters;

    const where = {
      status: PaymentStatus.paid,
      ...(startDate || endDate ? {
        created_at: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate })
        }
      } : {})
    };

    const [
      totalPayments,
      totalAmount,
      platformRevenue,
      paymentsByMethod,
      recentPayments
    ] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where,
        _sum: { amount: true },
        _avg: { amount: true }
      }),
      prisma.payment.aggregate({
        where,
        _sum: { amount: true }
      }),
      prisma.payment.groupBy({
        by: ['mpesa_transaction_id'],
        where,
        _count: true,
        _sum: { amount: true }
      }),
      prisma.payment.findMany({
        where,
        take: 10,
        orderBy: { created_at: 'desc' },
        include: {
          Booking: {
            select: {
              id: true,
              check_in: true,
              check_out: true
            }
          }
        }
      })
    ]);

    const platformFeePercentage = 0.15;
    const totalRevenue = totalAmount._sum.amount || 0;

    return {
      summary: {
        totalPayments,
        totalRevenue,
        platformRevenue: totalRevenue * platformFeePercentage,
        hostRevenue: totalRevenue * (1 - platformFeePercentage),
        averagePayment: totalAmount._avg.amount || 0
      },
      byMethod: paymentsByMethod.map((pm: any) => ({
        method: pm.mpesa_transaction_id ? 'mpesa' : 'card',
        count: pm._count,
        total: pm._sum?.amount || 0
      })),
      recent: recentPayments
    };
  }

  /**
   * Ban/unban user
   */
  async toggleUserBan(
    userId: number,
    adminId: number,
    ban: boolean,
    reason?: string
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === UserRole.SUPER_ADMIN) {
      throw new Error('Cannot ban super admin users');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        is_active: !ban
      }
    });

    // Notify user
    await this.notificationService.create({
      userId: userId.toString(),
      type: 'PROPERTY_REJECTED',
      title: ban ? 'Account Suspended' : 'Account Reactivated',
      message: ban
        ? `Your account has been suspended. Reason: ${reason}`
        : 'Your account has been reactivated.',
      actionUrl: '/profile'
    });

    // Log action
    await this.auditService.log({
      actorId: adminId.toString(),
      actorRole: UserRole.SUPER_ADMIN,
      action: ban ? 'BAN' : 'UNBAN',
      targetType: 'user',
      targetId: userId.toString(),
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return updated;
  }

  /**
   * Delete user (soft delete by deactivation)
   */
  async deleteUser(userId: number, adminId: number, reason: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        Booking: {
          where: {
            status: {
              in: [BookingStatus.confirmed, BookingStatus.checked_in]
            }
          }
        }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === UserRole.SUPER_ADMIN) {
      throw new Error('Cannot delete super admin users');
    }

    if (user.Booking.length > 0) {
      throw new Error('Cannot delete user with active bookings');
    }

    const deleted = await prisma.user.update({
      where: { id: userId },
      data: {
        is_active: false,
        email: `deleted_${Date.now()}_${user.email}`,
        phone: user.phone ? `deleted_${Date.now()}_${user.phone}` : null
      }
    });

    // Log deletion
    await this.auditService.log({
      actorId: adminId.toString(),
      actorRole: UserRole.SUPER_ADMIN,
      action: 'DELETE',
      targetType: 'user',
      targetId: userId.toString(),
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return deleted;
  }
}
