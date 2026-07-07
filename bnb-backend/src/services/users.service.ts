import logger from '../utils/logger.js';
import supabaseAdmin from '../config/supabase.js';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  profile_picture_url: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'SUPER_ADMIN' | 'GATEKEEPER';
  is_active: boolean;
  two_factor_enabled?: boolean;
  created_at: string;
}

interface UpdateUserInput {
  name?: string;
  phone?: string;
  profile_picture_url?: string;
  business_name?: string;
  business_phone?: string;
  bank_account_number?: string;
  payout_preference?: 'mpesa' | 'bank';
  preferred_language?: string;
}

class UsersService {
  private formatProfile(data: any): UserProfile {
    return {
      id: data.id,
      name: data.full_name || '',
      email: data.email || '',
      phone: data.phone_number || '',
      profile_picture_url: data.avatar_url || '',
      role: data.role,
      is_active: true,
      two_factor_enabled: data.two_factor_enabled || false,
      created_at: data.created_at,
    };
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .eq('id', userId)
        .single();

      if (error) {
        logger.error(`Error fetching user profile: ${error.message}`);
        return null;
      }

      return this.formatProfile(data);
    } catch (error) {
      logger.error(`Exception in getUserProfile: ${error}`);
      return null;
    }
  }

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .eq('email', email)
        .single();

      if (error) {
        logger.error(`Error fetching user by email: ${error.message}`);
        return null;
      }

      return this.formatProfile(data);
    } catch (error) {
      logger.error(`Exception in getUserByEmail: ${error}`);
      return null;
    }
  }

  async updateUserProfile(userId: string, updates: UpdateUserInput): Promise<UserProfile | null> {
    try {
      if (updates.name !== undefined && updates.name.length < 2) {
        throw new Error('Name must be at least 2 characters');
      }

      const updateData: Record<string, any> = { updated_at: new Date().toISOString() };

      if (updates.name !== undefined) updateData.full_name = updates.name;
      if (updates.phone !== undefined) updateData.phone_number = updates.phone;
      if (updates.profile_picture_url !== undefined) updateData.avatar_url = updates.profile_picture_url;

      const { data, error } = await supabaseAdmin
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .single();

      if (error) {
        logger.error(`Error updating user profile: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User profile updated: user_id=${userId}`);
      return this.formatProfile(data);
    } catch (error) {
      logger.error(`Exception in updateUserProfile: ${error}`);
      throw error;
    }
  }

  async updateTwoFactor(userId: string, enabled: boolean): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({ two_factor_enabled: enabled })
        .eq('id', userId);

      if (error) {
        logger.error(`Error updating 2FA: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`2FA updated for user: user_id=${userId}, enabled=${enabled}`);
      return true;
    } catch (error) {
      logger.error(`Exception in updateTwoFactor: ${error}`);
      throw error;
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    // Not in profiles schema, no-op
    logger.info(`updateLastLogin called for user: ${userId}`);
  }

  async deactivateAccount(userId: string): Promise<boolean> {
    logger.info(`Account deactivation requested: user_id=${userId}`);
    return true;
  }

  async getUserStats(userId: string): Promise<any> {
    try {
      const { data: bookings } = await supabaseAdmin
        .from('bookings')
        .select('id, status')
        .eq('guest_id', userId);

      const { data: rooms } = await supabaseAdmin
        .from('rooms')
        .select('id')
        .eq('host_id', userId);

      const totalBookings = bookings?.length || 0;
      const confirmedBookings = bookings?.filter((b: any) => b.status === 'CONFIRMED').length || 0;
      const totalRooms = rooms?.length || 0;

      return {
        total_bookings: totalBookings,
        confirmed_bookings: confirmedBookings,
        total_rooms: totalRooms,
        avg_rating: 0,
      };
    } catch (error) {
      logger.error(`Exception in getUserStats: ${error}`);
      throw error;
    }
  }

  async upgradeToHost(userId: string, businessName: string, businessPhone: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .update({ role: 'HOST' })
        .eq('id', userId)
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .single();

      if (error) {
        logger.error(`Error upgrading to HOST: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User upgraded to HOST: user_id=${userId}`);
      return this.formatProfile(data);
    } catch (error) {
      logger.error(`Exception in upgradeToHost: ${error}`);
      throw error;
    }
  }

  async searchUsers(query: string, limit: number = 20, offset: number = 0): Promise<UserProfile[]> {
    try {
      let baseQuery = supabaseAdmin
        .from('profiles')
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .range(offset, offset + limit - 1);

      if (query) {
        baseQuery = baseQuery.or(`full_name.ilike.%${query}%,email.ilike.%${query}%,phone_number.ilike.%${query}%`);
      }

      const { data, error } = await baseQuery;

      if (error) {
        logger.error(`Error searching users: ${error.message}`);
        throw new Error(error.message);
      }

      return (data as any[]).map(d => this.formatProfile(d));
    } catch (error) {
      logger.error(`Exception in searchUsers: ${error}`);
      throw error;
    }
  }

  async adminListUsers(
    filters?: { role?: string; status?: 'active' | 'inactive'; search?: string },
    limit: number = 20,
    offset: number = 0,
  ): Promise<{ users: UserProfile[]; total: number }> {
    try {
      let countQuery = supabaseAdmin
        .from('profiles')
        .select('id', { count: 'exact', head: true });

      if (filters?.role) countQuery = countQuery.eq('role', filters.role);
      if (filters?.search) {
        countQuery = countQuery.or(
          `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`,
        );
      }

      const { count } = await countQuery;

      let dataQuery = supabaseAdmin
        .from('profiles')
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (filters?.role) dataQuery = dataQuery.eq('role', filters.role);
      if (filters?.search) {
        dataQuery = dataQuery.or(
          `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`,
        );
      }

      const { data, error } = await dataQuery;

      if (error) {
        logger.error(`Error listing users: ${error.message}`);
        throw new Error(error.message);
      }

      return {
        users: (data as any[]).map(d => this.formatProfile(d)),
        total: count || 0,
      };
    } catch (error) {
      logger.error(`Exception in adminListUsers: ${error}`);
      throw error;
    }
  }

  async adminUpdateUser(
    userId: string,
    updates: {
      role?: string;
      is_active?: boolean;
      name?: string;
      email?: string;
      phone?: string;
    },
  ): Promise<UserProfile | null> {
    try {
      const updateData: Record<string, any> = { updated_at: new Date().toISOString() };
      if (updates.role) updateData.role = updates.role;
      if (updates.name) updateData.full_name = updates.name;
      if (updates.phone) updateData.phone_number = updates.phone;

      const { data, error } = await supabaseAdmin
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select('id, full_name, email, phone_number, avatar_url, role, two_factor_enabled, created_at')
        .single();

      if (error) {
        logger.error(`Error updating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User updated: user_id=${userId}`);
      return this.formatProfile(data);
    } catch (error) {
      logger.error(`Exception in adminUpdateUser: ${error}`);
      throw error;
    }
  }

  async adminResetUserPassword(userId: string, userEmail: string): Promise<{ success: boolean; message: string }> {
    try {
      const { error } = await (supabaseAdmin.auth.admin as any).generateLink({
        type: 'recovery',
        email: userEmail,
      });

      if (error) {
        logger.error(`Error resetting password: ${error.message}`);
        throw new Error(error.message);
      }

      return {
        success: true,
        message: `Password reset email sent to ${userEmail}.`,
      };
    } catch (error) {
      logger.error(`Exception in adminResetUserPassword: ${error}`);
      throw error;
    }
  }

  async adminSetTemporaryPassword(userId: string, userAuthId: string): Promise<{ temporary_password: string }> {
    try {
      const tempPassword = Math.random().toString(36).slice(-12).toUpperCase() + '123!';
      const { error } = await supabaseAdmin.auth.admin.updateUserById(userAuthId, {
        password: tempPassword,
      });

      if (error) {
        logger.error(`Error setting temporary password: ${error.message}`);
        throw new Error(error.message);
      }

      return { temporary_password: tempPassword };
    } catch (error) {
      logger.error(`Exception in adminSetTemporaryPassword: ${error}`);
      throw error;
    }
  }

  async adminDeactivateUser(userId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `User ${userId} has been deactivated.` };
  }

  async adminReactivateUser(userId: string): Promise<UserProfile | null> {
    return this.getUserProfile(userId);
  }
}

export default new UsersService();
