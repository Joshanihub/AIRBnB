import { Request, Response } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/rbac.middleware';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const range = req.query.range as string || '30d';
    const days = parseInt(range.replace('d', '')) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [
      totalRevenue,
      totalBookings,
      activeProperties,
      pendingCheckins,
      pendingCheckouts,
      totalUsers,
      pendingHosts,
      avgOccupancy
    ] = await Promise.all([
      // Total revenue from paid bookings
      prisma.payment.aggregate({
        where: {
          status: 'paid',
          created_at: { gte: startDate }
        },
        _sum: { amount: true }
      }),
      
      // Total bookings in period
      prisma.booking.count({
        where: { created_at: { gte: startDate } }
      }),
      
      // Active properties
      prisma.room.count({
        where: { is_active: true, is_published: true }
      }),
      
      // Pending check-ins (today)
      prisma.booking.count({
        where: {
          check_in: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999))
          },
          status: 'confirmed'
        }
      }),
      
      // Pending check-outs (today)
      prisma.booking.count({
        where: {
          check_out: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999))
          },
          status: 'checked_in'
        }
      }),
      
      // Total users
      prisma.user.count(),
      
      // Pending host approvals
      prisma.user.count({
        where: {
          role: 'host',
          host_approved: false
        }
      }),
      
      // Average occupancy (simplified calculation)
      prisma.booking.aggregate({
        where: {
          status: { in: ['confirmed', 'checked_in'] },
          check_in: { gte: startDate }
        },
        _avg: { total_amount: true }
      })
    ]);

    // Get revenue data for chart
    const revenueData = await prisma.payment.findMany({
      where: {
        status: 'paid',
        created_at: { gte: startDate }
      },
      select: {
        created_at: true,
        amount: true
      },
      orderBy: { created_at: 'asc' }
    });

    // Group revenue by day for chart
    const dailyRevenue = new Map<string, number>();
    revenueData.forEach(payment => {
      const day = payment.created_at.toISOString().split('T')[0];
      dailyRevenue.set(day, (dailyRevenue.get(day) || 0) + payment.amount);
    });

    // Generate chart data array
    const chartData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const day = date.toISOString().split('T')[0];
      chartData.push(dailyRevenue.get(day) || 0);
    }

    // Normalize chart data to percentages
    const maxRevenue = Math.max(...chartData, 1);
    const revenueDataPercentages = chartData.map(val => (val / maxRevenue) * 100);

    const stats = {
      totalRevenue: totalRevenue._sum.amount || 0,
      totalBookings,
      activeProperties,
      occupancyRate: 75, // Placeholder - would need complex calculation
      pendingCheckins,
      pendingCheckouts,
      monthlyGrowth: 12.5, // Placeholder - would need comparison with previous period
      averageRating: 4.3, // Placeholder - would need aggregation
      revenueData: revenueDataPercentages
    };

    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
};

export const getPendingHosts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const pendingHosts = await prisma.user.findMany({
      where: {
        role: 'host',
        host_approved: false
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        business_name: true,
        business_phone: true,
        created_at: true,
        verification_data: true
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(pendingHosts);
  } catch (error) {
    console.error('Get pending hosts error:', error);
    res.status(500).json({ message: 'Failed to fetch pending hosts' });
  }
};

export const approveHost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const { id } = req.params;
    const hostId = parseInt(id);

    const updatedHost = await prisma.user.update({
      where: { id: hostId },
      data: {
        host_approved: true,
        host_approved_at: new Date(),
        host_approved_by: req.user.id
      },
      select: {
        id: true,
        name: true,
        email: true,
        host_approved: true,
        host_approved_at: true
      }
    });

    res.json(updatedHost);
  } catch (error) {
    console.error('Approve host error:', error);
    res.status(500).json({ message: 'Failed to approve host' });
  }
};

export const rejectHost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const { id } = req.params;
    const hostId = parseInt(id);
    const { reason } = req.body;

    // You could add a rejection reason field to the schema
    // For now, we'll just delete the host account or set a flag
    
    await prisma.user.update({
      where: { id: hostId },
      data: {
        // Option 1: Delete the account
        // Or Option 2: Add a rejected flag field
        role: 'client' // Downgrade to client
      }
    });

    res.json({ message: 'Host application rejected' });
  } catch (error) {
    console.error('Reject host error:', error);
    res.status(500).json({ message: 'Failed to reject host' });
  }
};

export const getAllProperties = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const properties = await prisma.room.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            host_approved: true
          }
        },
        images: true,
        _count: {
          select: {
            bookings: true,
            reviews: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(properties);
  } catch (error) {
    console.error('Get all properties error:', error);
    res.status(500).json({ message: 'Failed to fetch properties' });
  }
};

export const getAllBookings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const bookings = await prisma.booking.findMany({
      include: {
        user: {
          select: { name: true, email: true }
        },
        room: {
          select: { name: true, owner: { select: { name: true } } }
        },
        payment: {
          select: { status: true, amount: true, paid_at: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(bookings);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const getPlatformMetrics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Super admin access required' });
    }

    const [
      userStats,
      propertyStats,
      bookingStats,
      revenueStats
    ] = await Promise.all([
      // User statistics by role
      prisma.user.groupBy({
        by: ['role'],
        _count: true
      }),
      
      // Property statistics
      prisma.room.aggregate({
        _count: { id: true },
        _avg: { price_per_night: true }
      }),
      
      // Booking statistics by status
      prisma.booking.groupBy({
        by: ['status'],
        _count: true
      }),
      
      // Revenue statistics
      prisma.payment.aggregate({
        where: { status: 'paid' },
        _sum: { amount: true },
        _count: true
      })
    ]);

    const metrics = {
      users: userStats,
      properties: propertyStats,
      bookings: bookingStats,
      revenue: revenueStats
    };

    res.json(metrics);
  } catch (error) {
    console.error('Get platform metrics error:', error);
    res.status(500).json({ message: 'Failed to fetch platform metrics' });
  }
};
