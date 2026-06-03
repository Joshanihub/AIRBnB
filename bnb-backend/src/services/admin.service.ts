import logger from '../utils/logger.js';
import supabaseAdmin from '../config/supabase.js';

class AdminService {
  /**
   * Get platform statistics
   */
  async getPlatformStats(): Promise<any> {
    try {
      // Total users
      const { data: usersData } = await supabaseAdmin
        .from('users')
        .select('count', { count: 'exact' });

      // Total rooms
      const { data: roomsData } = await supabaseAdmin
        .from('rooms')
        .select('count', { count: 'exact' });

      // Total bookings
      const { data: bookingsData } = await supabaseAdmin
        .from('bookings')
        .select('count', { count: 'exact' });

      // Total revenue (paid payments)
      const { data: paymentsData } = await supabaseAdmin
        .from('payments')
        .select('amount')
        .eq('status', 'paid');

      const totalRevenue = paymentsData?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;

      // Hosts count
      const { data: hostsData } = await supabaseAdmin
        .from('users')
        .select('count', { count: 'exact' })
        .eq('role', 'HOST');

      return {
        total_users: usersData?.[0]?.count || 0,
        total_hosts: hostsData?.[0]?.count || 0,
        total_rooms: roomsData?.[0]?.count || 0,
        total_bookings: bookingsData?.[0]?.count || 0,
        total_revenue_ksh: totalRevenue,
      };
    } catch (error) {
      logger.error(`Exception in getPlatformStats: ${error}`);
      throw error;
    }
  }

  /**
   * Get all users (paginated)
   */
  async getAllUsers(limit: number = 50, offset: number = 0): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select(`
          id, name, email, phone, role, is_active,
          business_name, referral_credits, last_login, created_at
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching users: ${error.message}`);
        throw new Error(error.message);
      }

      return data || [];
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
      let query = supabaseAdmin
        .from('bookings')
        .select(`
          id, user_id, room_id, check_in, check_out, status,
          total_amount, created_at,
          users:user_id(name, email),
          rooms:room_id(name)
        `)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query.range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching bookings: ${error.message}`);
        throw new Error(error.message);
      }

      return data || [];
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
      let query = supabaseAdmin
        .from('payments')
        .select(`
          id, booking_id, amount, status, paid_at, created_at,
          bookings:booking_id(id, user_id)
        `)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query.range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching payments: ${error.message}`);
        throw new Error(error.message);
      }

      return data || [];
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
      let query = supabaseAdmin
        .from('rooms')
        .select(`
          id, name, owner_id, price_per_night, capacity,
          is_published, avg_rating, review_count, created_at,
          users:owner_id(name, email)
        `)
        .order('created_at', { ascending: false });

      if (published !== undefined) {
        query = query.eq('is_published', published);
      }

      const { data, error } = await query.range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching rooms: ${error.message}`);
        throw new Error(error.message);
      }

      return data || [];
    } catch (error) {
      logger.error(`Exception in getAllRooms: ${error}`);
      throw error;
    }
  }

  /**
   * Deactivate user (admin)
   */
  async deactivateUser(userId: number): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ is_active: false })
        .eq('id', userId);

      if (error) {
        logger.error(`Error deactivating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User deactivated by admin: user_id=${userId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in deactivateUser: ${error}`);
      throw error;
    }
  }

  /**
   * Activate user (admin)
   */
  async activateUser(userId: number): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ is_active: true })
        .eq('id', userId);

      if (error) {
        logger.error(`Error activating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User activated by admin: user_id=${userId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in activateUser: ${error}`);
      throw error;
    }
  }

  /**
   * Ban room (admin)
   */
  async banRoom(roomId: number, reason: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('rooms')
        .update({
          is_active: false,
          is_published: false,
          // Could add a ban_reason field if schema is extended
        })
        .eq('id', roomId);

      if (error) {
        logger.error(`Error banning room: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Room banned by admin: room_id=${roomId}, reason=${reason}`);
      return true;
    } catch (error) {
      logger.error(`Exception in banRoom: ${error}`);
      throw error;
    }
  }

  /**
   * Unban room (admin)
   */
  async unbanRoom(roomId: number): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('rooms')
        .update({ is_active: true })
        .eq('id', roomId);

      if (error) {
        logger.error(`Error unbanning room: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Room unbanned by admin: room_id=${roomId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in unbanRoom: ${error}`);
      throw error;
    }
  }

  /**
   * Hide review (admin)
   */
  async hideReview(reviewId: number, reason: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('reviews')
        .update({ is_visible: false })
        .eq('id', reviewId);

      if (error) {
        logger.error(`Error hiding review: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Review hidden by admin: review_id=${reviewId}, reason=${reason}`);
      return true;
    } catch (error) {
      logger.error(`Exception in hideReview: ${error}`);
      throw error;
    }
  }

  /**
   * Unhide review (admin)
   */
  async unhideReview(reviewId: number): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('reviews')
        .update({ is_visible: true })
        .eq('id', reviewId);

      if (error) {
        logger.error(`Error unhiding review: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Review unhidden by admin: review_id=${reviewId}`);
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
      const { data: payments, error } = await supabaseAdmin
        .from('payments')
        .select('amount, status, created_at')
        .eq('status', 'paid');

      if (error) {
        logger.error(`Error fetching payment analytics: ${error.message}`);
        throw new Error(error.message);
      }

      if (!payments || payments.length === 0) {
        return {
          total_paid: 0,
          transaction_count: 0,
          average_transaction: 0,
        };
      }

      const totalPaid = payments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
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
      const { data: bookings, error } = await supabaseAdmin
        .from('bookings')
        .select('status, total_amount, created_at');

      if (error) {
        logger.error(`Error fetching booking analytics: ${error.message}`);
        throw new Error(error.message);
      }

      if (!bookings || bookings.length === 0) {
        return {
          total_bookings: 0,
          confirmed: 0,
          cancelled: 0,
          total_revenue: 0,
        };
      }

      const confirmed = bookings.filter((b: any) => b.status === 'confirmed').length;
      const cancelled = bookings.filter((b: any) => b.status === 'cancelled').length;
      const totalRevenue = bookings
        .filter((b: any) => b.status === 'confirmed' || b.status === 'checked_out')
        .reduce((sum: number, b: any) => sum + (b.total_amount || 0), 0);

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
}

export default new AdminService();
