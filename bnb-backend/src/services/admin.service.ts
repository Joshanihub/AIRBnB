import logger from '../utils/logger.js';
import { prisma } from './prisma.service.js';

class AdminService {
  /**
   * Get platform statistics
   */
  async getPlatformStats(): Promise<any> {
    try {
      const totalUsers = await prisma.user.count();
      const totalRooms = await prisma.room.count();
      const totalBookings = await prisma.booking.count();
      const totalHosts = await prisma.user.count({
        where: { role: 'HOST' }
      });

      const payments = await prisma.payment.findMany({
        where: {
          status: {
            in: ['COMPLETED', 'SUCCESS', 'paid']
          }
        },
        select: { amount: true }
      });

      const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

      return {
        total_users: totalUsers,
        total_hosts: totalHosts,
        total_rooms: totalRooms,
        total_bookings: totalBookings,
        total_revenue_ksh: totalRevenue,
      };
    } catch (error) {
      logger.error(`Exception in getPlatformStats: ${error}`);
      throw error;
    }
  }

  async getPlatformStatsV2(): Promise<any> {
    return this.getPlatformStats();
  }

  async getPlatformStatsFixed(): Promise<any> {
    return this.getPlatformStats();
  }

  /**
   * Get all users (paginated)
   */
  async getAllUsers(limit: number = 50, offset: number = 0): Promise<any[]> {
    try {
      const data = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
          isActive: true
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(u => ({
        ...u,
        created_at: u.createdAt,
        is_active: u.isActive
      }));
    } catch (error) {
      logger.error(`Exception in getAllUsers: ${error}`);
      throw error;
    }
  }

  /**
   * Get all bookings (paginated)
   */
  async getAllBookings(limit: number = 50, offset: number = 0, status?: string): Promise<any[]> {
    try {
      const where: any = {};
      if (status) {
        where.status = status.toUpperCase();
      }

      const data = await prisma.booking.findMany({
        where,
        select: {
          id: true,
          userId: true,
          roomId: true,
          checkIn: true,
          checkOut: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true
            }
          },
          room: {
            select: {
              title: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(b => ({
        id: b.id,
        user_id: b.userId,
        room_id: b.roomId,
        check_in: b.checkIn,
        check_out: b.checkOut,
        status: b.status,
        total_amount: b.totalAmount,
        created_at: b.createdAt,
        users: b.user,
        rooms: { name: b.room?.title }
      }));
    } catch (error) {
      logger.error(`Exception in getAllBookings: ${error}`);
      throw error;
    }
  }

  /**
   * Get all payments (paginated)
   */
  async getAllPayments(limit: number = 50, offset: number = 0, status?: string): Promise<any[]> {
    try {
      const where: any = {};
      if (status) {
        where.status = status.toUpperCase();
      }

      const data = await prisma.payment.findMany({
        where,
        select: {
          id: true,
          bookingId: true,
          amount: true,
          status: true,
          createdAt: true,
          booking: {
            select: {
              id: true,
              userId: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(p => ({
        id: p.id,
        booking_id: p.bookingId,
        amount: p.amount,
        status: p.status,
        created_at: p.createdAt,
        bookings: {
          id: p.booking?.id,
          user_id: p.booking?.userId
        }
      }));
    } catch (error) {
      logger.error(`Exception in getAllPayments: ${error}`);
      throw error;
    }
  }

  /**
   * Get all rooms (paginated)
   */
  async getAllRooms(limit: number = 50, offset: number = 0, published?: boolean): Promise<any[]> {
    try {
      const where: any = {};
      if (published !== undefined) {
        where.status = published ? 'PUBLISHED' : 'DRAFT';
      }

      const data = await prisma.room.findMany({
        where,
        select: {
          id: true,
          title: true,
          hostId: true,
          pricePerNight: true,
          capacity: true,
          status: true,
          createdAt: true,
          avgRating: true,
          reviewCount: true,
          host: {
            select: {
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(r => ({
        id: r.id,
        name: r.title,
        owner_id: r.hostId,
        price_per_night: r.pricePerNight,
        capacity: r.capacity,
        status: r.status,
        created_at: r.createdAt,
        is_published: r.status === 'PUBLISHED',
        users: r.host,
        avg_rating: r.avgRating || 0,
        review_count: r.reviewCount || 0
      }));
    } catch (error) {
      logger.error(`Exception in getAllRooms: ${error}`);
      throw error;
    }
  }

  /**
   * Deactivate user (admin)
   */
  async deactivateUser(userId: string): Promise<boolean> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isActive: false }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in deactivateUser: ${error}`);
      return false;
    }
  }

  /**
   * Activate user (admin)
   */
  async activateUser(userId: string): Promise<boolean> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { isActive: true }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in activateUser: ${error}`);
      return false;
    }
  }

  /**
   * Ban room (admin)
   */
  async banRoom(roomId: string, reason: string): Promise<boolean> {
    try {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: 'BANNED' }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in banRoom: ${error}`);
      throw error;
    }
  }

  /**
   * Unban room (admin)
   */
  async unbanRoom(roomId: string): Promise<boolean> {
    try {
      await prisma.room.update({
        where: { id: roomId },
        data: { status: 'DRAFT' }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in unbanRoom: ${error}`);
      throw error;
    }
  }

  /**
   * Hide review (admin)
   */
  async hideReview(reviewId: string, reason: string): Promise<boolean> {
    try {
      await prisma.review.update({
        where: { id: Number(reviewId) },
        data: { isVisible: false }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in hideReview: ${error}`);
      throw error;
    }
  }

  /**
   * Unhide review (admin)
   */
  async unhideReview(reviewId: string): Promise<boolean> {
    try {
      await prisma.review.update({
        where: { id: Number(reviewId) },
        data: { isVisible: true }
      });
      return true;
    } catch (error) {
      logger.error(`Exception in unhideReview: ${error}`);
      throw error;
    }
  }

  /**
   * Get payment analytics
   */
  async getPaymentAnalytics(): Promise<any> {
    try {
      const payments = await prisma.payment.findMany({
        where: {
          status: {
            in: ['COMPLETED', 'SUCCESS', 'paid']
          }
        },
        select: {
          amount: true,
          status: true,
          createdAt: true
        }
      });

      if (!payments || payments.length === 0) {
        return {
          total_paid_ksh: 0,
          transaction_count: 0,
          average_transaction_ksh: 0,
        };
      }

      const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const avgTransaction = Math.round(totalPaid / payments.length);

      return {
        total_paid_ksh: totalPaid,
        transaction_count: payments.length,
        average_transaction_ksh: avgTransaction,
      };
    } catch (error) {
      logger.error(`Exception in getPaymentAnalytics: ${error}`);
      throw error;
    }
  }

  /**
   * Get booking analytics
   */
  async getBookingAnalytics(): Promise<any> {
    try {
      const bookings = await prisma.booking.findMany({
        select: {
          status: true,
          totalAmount: true,
          createdAt: true
        }
      });

      if (!bookings || bookings.length === 0) {
        return {
          total_bookings: 0,
          confirmed_bookings: 0,
          cancelled_bookings: 0,
          estimated_revenue_ksh: 0,
        };
      }

      const confirmed = bookings.filter(b => ['CONFIRMED', 'CHECKED_IN'].includes(b.status)).length;
      const cancelled = bookings.filter(b => b.status === 'CANCELLED').length;
      const totalRevenue = bookings
        .filter(b => ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'COMPLETED'].includes(b.status))
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);

      return {
        total_bookings: bookings.length,
        confirmed_bookings: confirmed,
        cancelled_bookings: cancelled,
        estimated_revenue_ksh: totalRevenue,
      };
    } catch (error) {
      logger.error(`Exception in getBookingAnalytics: ${error}`);
      throw error;
    }
  }

  /**
   * Get all expenses
   */
  async getExpenses(limit: number = 50, offset: number = 0): Promise<{ expenses: any[]; total: number }> {
    try {
      // Expenses table doesn't exist in Prisma schema - return mock data
      return { expenses: [], total: 0 };
    } catch (error) {
      logger.error(`Exception in getExpenses: ${error}`);
      throw error;
    }
  }

  /**
   * Create an expense
   */
  async createExpense(expenseData: any, adminId: string): Promise<any> {
    try {
      // Expenses table doesn't exist in Prisma schema - return mock
      return { id: 'dummy', ...expenseData };
    } catch (error) {
      logger.error(`Exception in createExpense: ${error}`);
      throw error;
    }
  }

  /**
   * Delete an expense
   */
  async deleteExpense(expenseId: string): Promise<void> {
    try {
      // Expenses table doesn't exist in Prisma schema - no-op
    } catch (error) {
      logger.error(`Exception in deleteExpense: ${error}`);
      throw error;
    }
  }

  /**
   * Get expense categories
   */
  async getExpenseCategories(): Promise<any[]> {
    try {
      // Return hardcoded categories since table doesn't exist
      return [
        { id: '1', name: 'Marketing' },
        { id: '2', name: 'Server & Hosting' },
        { id: '3', name: 'Software Licenses' },
        { id: '4', name: 'Payroll' },
        { id: '5', name: 'Legal & Compliance' },
        { id: '6', name: 'Office Supplies' }
      ];
    } catch (error) {
      logger.error(`Exception in getExpenseCategories: ${error}`);
      throw error;
    }
  }
}

export default new AdminService();
