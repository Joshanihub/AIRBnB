/**
 * Admin Service
 * Platform-wide management for SUPER_ADMIN users
 * Handles user management, host verification, property approval, analytics
 */

import { PrismaClient, UserRole, VerificationStatus, PropertyStatus, BookingStatus, PaymentStatus } from '@prisma/client';
import { NotificationService } from './notification.service';
import { AuditService } from './audit.service';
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
      prisma.user.count({ where: { isActive: true } }),

      // Host metrics
      prisma.host.count(),
      prisma.host.count({ where: { verificationStatus: VerificationStatus.VERIFIED } }),
      prisma.host.count({ where: { verificationStatus: VerificationStatus.PENDING } }),

      // Property metrics
      prisma.property.count(),
      prisma.property.count({ where: { status: PropertyStatus.PUBLISHED } }),
      prisma.property.count({ where: { status: PropertyStatus.PENDING_REVIEW } }),

      // Booking metrics
      prisma.booking.count({ where: { createdAt: { gte: startDate } } }),
      prisma.booking.count({
        where: {
          status: BookingStatus.CONFIRMED,
          createdAt: { gte: startDate }
        }
      }),

      // Revenue metrics
      prisma.payment.aggregate({
        where: {
          status: PaymentStatus.COMPLETED,
          createdAt: { gte: startDate }
        },
        _sum: { amount: true }
      }),
      prisma.payment.aggregate({
        where: {
          status: PaymentStatus.COMPLETED,
          createdAt: { gte: startDate }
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
      prisma.property.count({
        where: {
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate())
          }
        }
      }),

      // Recent activity
      prisma.auditLog.findMany({
        take: 20,
        orderBy: { createdAt: 'desc' },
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
        }
      })
    ]);

    const platformFeePercentage = 0.15;
    const platformEarnings = (totalRevenue._sum.amount?.toNumber() || 0) * platformFeePercentage;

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
        total: totalRevenue._sum.amount?.toNumber() || 0,
        platform: platformEarnings,
        hosts: (totalRevenue._sum.amount?.toNumber() || 0) - platformEarnings,
        period
      },
      recentActivity: recentActivity.map(log => ({
        id: log.id,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        actor: {
          name: `${log.actor.firstName || ''} ${log.actor.lastName || ''}`.trim() || log.actor.email,
          role: log.actor.role
        },
        timestamp: log.createdAt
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
          firstName: true,
          lastName: true,
          role: true,
          authProvider: true,
          isActive: true,
          isVerified: true,
          emailVerified: true,
          phoneVerified: true,
          createdAt: true,
          lastLoginAt: true,
          hostProfile: {
            select: {
              id: true,
              verificationStatus: true,
              subscriptionPlan: true,
              totalProperties: true,
              totalBookings: true,
              isSuspended: true
            }
          }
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
    verificationStatus?: VerificationStatus;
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
      prisma.host.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
              createdAt: true
            }
          },
          _count: {
            select: {
              properties: true,
              bookings: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.host.count({ where })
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
  async verifyHost(hostId: string, adminId: string, notes?: string) {
    const host = await prisma.host.findUnique({
      where: { id: hostId },
      include: {
        user: true
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    if (host.verificationStatus === VerificationStatus.VERIFIED) {
      throw new Error('Host is already verified');
    }

    const verified = await prisma.host.update({
      where: { id: hostId },
      data: {
        verificationStatus: VerificationStatus.VERIFIED,
        verifiedAt: new Date(),
        verificationNotes: notes
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: host.userId,
      type: 'PROPERTY_APPROVED',
      title: 'Host Verification Approved',
      message: 'Your host profile has been verified! You can now create properties.',
      actionUrl: '/host/properties'
    });

    // Log verification
    await this.auditService.log({
      actorId: adminId,
      actorRole: UserRole.SUPER_ADMIN,
      action: 'APPROVE',
      targetType: 'host',
      targetId: hostId,
      metadata: { notes },
      ipAddress: '',
      userAgent: ''
    });

    return verified;
  }

  /**
   * Reject host verification
   */
  async rejectHost(hostId: string, adminId: string, reason: string) {
    const host = await prisma.host.findUnique({
      where: { id: hostId },
      include: {
        user: true
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    const rejected = await prisma.host.update({
      where: { id: hostId },
      data: {
        verificationStatus: VerificationStatus.REJECTED,
        verificationNotes: reason
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: host.userId,
      type: 'PROPERTY_REJECTED',
      title: 'Host Verification Rejected',
      message: `Your host verification was rejected. Reason: ${reason}`,
      actionUrl: '/host/profile'
    });

    // Log rejection
    await this.auditService.log({
      actorId: adminId,
      actorRole: UserRole.SUPER_ADMIN,
      action: 'REJECT',
      targetType: 'host',
      targetId: hostId,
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
    hostId: string,
    adminId: string,
    suspend: boolean,
    reason?: string
  ) {
    const host = await prisma.host.findUnique({
      where: { id: hostId },
      include: {
        user: true,
        properties: true
      }
    });

    if (!host) {
      throw new Error('Host not found');
    }

    await prisma.$transaction(async (tx) => {
      // Update host
      await tx.host.update({
        where: { id: hostId },
        data: {
          isSuspended: suspend,
          suspendedAt: suspend ? new Date() : null,
          suspensionReason: suspend ? reason : null
        }
      });

      // If suspending, also suspend all properties
      if (suspend) {
        await tx.property.updateMany({
          where: {
            hostId,
            status: PropertyStatus.PUBLISHED
          },
          data: {
            status: PropertyStatus.SUSPENDED
          }
        });
      }
    });

    // Notify host
    await this.notificationService.create({
      userId: host.userId,
      type: 'PROPERTY_REJECTED',
      title: suspend ? 'Account Suspended' : 'Account Reinstated',
      message: suspend
        ? `Your account has been suspended. Reason: ${reason}`
        : 'Your account has been reinstated and is now active.',
      actionUrl: '/host/dashboard'
    });

    // Log action
    await this.auditService.log({
      actorId: adminId,
      actorRole: UserRole.SUPER_ADMIN,
      action: suspend ? 'SUSPEND' : 'RESTORE',
      targetType: 'host',
      targetId: hostId,
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return { suspended: suspend, affectedProperties: host.properties.length };
  }

  /**
   * Get all properties with admin filters
   */
  async getProperties(filters: {
    status?: PropertyStatus;
    isFeatured?: boolean;
    hostId?: string;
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
      ...(status && { status }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(hostId && { hostId }),
      ...(city && { city }),
      ...(country && { country }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
          { address: { contains: search, mode: 'insensitive' as const } }
        ]
      })
    };

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          host: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          },
          _count: {
            select: {
              bookings: true,
              reviews: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.property.count({ where })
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
          property: {
            select: {
              id: true,
              title: true,
              city: true,
              country: true
            }
          },
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true
            }
          },
          host: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          },
          payments: {
            select: {
              id: true,
              amount: true,
              status: true,
              createdAt: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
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
      status: PaymentStatus.COMPLETED,
      ...(startDate || endDate ? {
        processedAt: {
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
        by: ['paymentMethod'],
        where,
        _count: true,
        _sum: { amount: true }
      }),
      prisma.payment.findMany({
        where,
        take: 10,
        orderBy: { processedAt: 'desc' },
        include: {
          booking: {
            select: {
              confirmationCode: true,
              property: {
                select: {
                  title: true
                }
              }
            }
          },
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true
            }
          }
        }
      })
    ]);

    const platformFeePercentage = 0.15;
    const totalRevenue = totalAmount._sum.amount?.toNumber() || 0;

    return {
      summary: {
        totalPayments,
        totalRevenue,
        platformRevenue: totalRevenue * platformFeePercentage,
        hostRevenue: totalRevenue * (1 - platformFeePercentage),
        averagePayment: totalAmount._avg.amount?.toNumber() || 0
      },
      byMethod: paymentsByMethod.map(pm => ({
        method: pm.paymentMethod,
        count: pm._count,
        total: pm._sum.amount?.toNumber() || 0
      })),
      recent: recentPayments
    };
  }

  /**
   * Ban/unban user
   */
  async toggleUserBan(
    userId: string,
    adminId: string,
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
        isActive: !ban
      }
    });

    // Notify user
    await this.notificationService.create({
      userId,
      type: 'PROPERTY_REJECTED',
      title: ban ? 'Account Suspended' : 'Account Reactivated',
      message: ban
        ? `Your account has been suspended. Reason: ${reason}`
        : 'Your account has been reactivated.',
      actionUrl: '/profile'
    });

    // Log action
    await this.auditService.log({
      actorId: adminId,
      actorRole: UserRole.SUPER_ADMIN,
      action: ban ? 'SUSPEND' : 'RESTORE',
      targetType: 'user',
      targetId: userId,
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return updated;
  }

  /**
   * Delete user (soft delete by deactivation)
   */
  async deleteUser(userId: string, adminId: string, reason: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        bookings: {
          where: {
            status: {
              in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN]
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

    if (user.bookings.length > 0) {
      throw new Error('Cannot delete user with active bookings');
    }

    const deleted = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        email: `deleted_${userId}@deleted.com`
      }
    });

    // Log deletion
    await this.auditService.log({
      actorId: adminId,
      actorRole: UserRole.SUPER_ADMIN,
      action: 'DELETE',
      targetType: 'user',
      targetId: userId,
      metadata: { reason },
      ipAddress: '',
      userAgent: ''
    });

    return deleted;
  }
}
