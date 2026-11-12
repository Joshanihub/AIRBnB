import logger from '../utils/logger.js';
import { prisma } from './prisma.service.js';

class AdminService {
  /**
   * Get platform statistics
   */
  async getPlatformStats(): Promise<any> {
    try {
      const totalUsers = await prisma.users.count();
      const totalRooms = await prisma.rooms.count();
      const totalBookings = await prisma.bookings.count();
      const totalHosts = await prisma.users.count({
        where: { role: 'HOST' }
      });

      const payments = await prisma.payments.findMany({
        where: {
          status: {
            in: ['COMPLETED', 'SUCCESS']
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
      const data = await prisma.users.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          created_at: true,
          is_active: true
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(u => ({
        ...u,
        created_at: u.created_at,
        is_active: u.is_active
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

      const data = await prisma.bookings.findMany({
        where,
        select: {
          id: true,
          guest_id: true,
          room_id: true,
          check_in: true,
          check_out: true,
          status: true,
          total_price: true,
          created_at: true,
          users_bookings_guest_idTousers: {
            select: {
              name: true,
              email: true
            }
          },
          rooms: {
            select: {
              title: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(b => ({
        id: b.id,
        user_id: b.guest_id,
        room_id: b.room_id,
        check_in: b.check_in,
        check_out: b.check_out,
        status: b.status,
        total_amount: b.total_price,
        created_at: b.created_at,
        users: b.users_bookings_guest_idTousers,
        rooms: { name: b.rooms?.title }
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

      const data = await prisma.payments.findMany({
        where,
        select: {
          id: true,
          booking_id: true,
          amount: true,
          status: true,
          created_at: true,
          bookings: {
            select: {
              id: true,
              guest_id: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(p => ({
        id: p.id,
        booking_id: p.booking_id,
        amount: p.amount,
        status: p.status,
        created_at: p.created_at,
        bookings: {
          id: p.bookings?.id,
          user_id: p.bookings?.guest_id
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

      const data = await prisma.rooms.findMany({
        where,
        select: {
          id: true,
          title: true,
          host_id: true,
          price_per_night: true,
          max_guests: true,
          status: true,
          created_at: true,
          avg_rating: true,
          review_count: true,
          users: {
            select: {
              name: true,
              email: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      return data.map(r => ({
        id: r.id,
        name: r.title,
        owner_id: r.host_id,
        price_per_night: r.price_per_night,
        capacity: r.max_guests,
        status: r.status,
        created_at: r.created_at,
        is_published: r.status === 'PUBLISHED',
        users: r.users,
        avg_rating: r.avg_rating || 0,
        review_count: r.review_count || 0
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
      await prisma.users.update({
        where: { id: userId },
        data: { is_active: false }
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
      await prisma.users.update({
        where: { id: userId },
        data: { is_active: true }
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
      await prisma.rooms.update({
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
      await prisma.rooms.update({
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
      await prisma.reviews.update({
        where: { id: reviewId },
        data: { status: 'HIDDEN' }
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
      await prisma.reviews.update({
        where: { id: reviewId },
        data: { status: 'PUBLISHED' }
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
      const payments = await prisma.payments.findMany({
        where: {
          status: {
            in: ['COMPLETED', 'SUCCESS']
          }
        },
        select: {
          amount: true,
          status: true,
          created_at: true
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
      const bookings = await prisma.bookings.findMany({
        select: {
          status: true,
          total_price: true,
          created_at: true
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

      const confirmed = bookings.filter(b => ['CONFIRMED', 'COMPLETED'].includes(b.status)).length;
      const cancelled = bookings.filter(b => b.status === 'CANCELLED').length;
      const totalRevenue = bookings
        .filter(b => ['CONFIRMED', 'COMPLETED'].includes(b.status))
        .reduce((sum, b) => sum + Number(b.total_price || 0), 0);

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
