import { SupabaseClient } from '@supabase/supabase-js';
import logger from '../utils/logger.js';
import supabaseAdmin from '../config/supabase.js';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  profile_picture_url: string;
  role: 'CLIENT' | 'HOST' | 'SUPER_ADMIN';
  is_active: boolean;
  business_name?: string;
  business_phone?: string;
  payout_preference?: 'mpesa' | 'bank';
  preferred_language?: string;
  two_factor_enabled?: boolean;
  referral_credits?: number;
  last_login?: string;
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
  /**
   * Get user profile by ID
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .eq('id', userId)
        .single();

      if (error) {
        logger.error(`Error fetching user profile: ${error.message}`);
        return null;
      }

      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in getUserProfile: ${error}`);
      return null;
    }
  }

  /**
   * Get user profile by email
   */
  async getUserByEmail(email: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .eq('email', email)
        .single();

      if (error) {
        logger.error(`Error fetching user by email: ${error.message}`);
        return null;
      }

      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in getUserByEmail: ${error}`);
      return null;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(
    userId: string,
    updates: UpdateUserInput
  ): Promise<UserProfile | null> {
    try {
      // Validate input
      if (updates.name !== undefined && updates.name.length < 2) {
        throw new Error('Name must be at least 2 characters');
      }

      if (updates.phone !== undefined && updates.phone.length < 7) {
        throw new Error('Invalid phone number');
      }

      if (updates.business_name !== undefined && updates.business_name.length > 100) {
        throw new Error('Business name cannot exceed 100 characters');
      }

      // Build update object
      const updateData: any = {
        updated_at: new Date().toISOString(),
      };

      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.phone !== undefined) updateData.phone = updates.phone;
      if (updates.profile_picture_url !== undefined) updateData.profile_picture_url = updates.profile_picture_url;
      if (updates.business_name !== undefined) updateData.business_name = updates.business_name;
      if (updates.business_phone !== undefined) updateData.business_phone = updates.business_phone;
      if (updates.bank_account_number !== undefined) updateData.bank_account_number = updates.bank_account_number;
      if (updates.payout_preference !== undefined) updateData.payout_preference = updates.payout_preference;
      if (updates.preferred_language !== undefined) updateData.preferred_language = updates.preferred_language;

      const { data, error } = await supabaseAdmin
        .from('users')
        .update(updateData)
        .eq('id', userId)
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .single();

      if (error) {
        logger.error(`Error updating user profile: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User profile updated: user_id=${userId}`);
      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in updateUserProfile: ${error}`);
      throw error;
    }
  }

  /**
   * Enable/disable two-factor authentication
   */
  async updateTwoFactor(userId: string, enabled: boolean): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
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

  /**
   * Update last login timestamp
   */
  async updateLastLogin(userId: string): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        logger.error(`Error updating last_login: ${error.message}`);
        return;
      }
    } catch (error) {
      logger.error(`Exception in updateLastLogin: ${error}`);
    }
  }

  /**
   * Deactivate user account
   */
  async deactivateAccount(userId: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ is_active: false })
        .eq('id', userId);

      if (error) {
        logger.error(`Error deactivating account: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Account deactivated: user_id=${userId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in deactivateAccount: ${error}`);
      throw error;
    }
  }

  /**
   * Get user booking stats
   */
  async getUserStats(userId: string): Promise<any> {
    try {
      // Get total bookings
      const { data: bookings, error: bookingsError } = await supabaseAdmin
        .from('bookings')
        .select('id, status')
        .eq('user_id', userId);

      if (bookingsError) throw bookingsError;

      // Get hosted rooms
      const { data: rooms, error: roomsError } = await supabaseAdmin
        .from('rooms')
        .select('id, avg_rating, review_count')
        .eq('owner_id', userId);

      if (roomsError) throw roomsError;

      // Calculate stats
      const totalBookings = bookings?.length || 0;
      const confirmedBookings = bookings?.filter((b: any) => b.status === 'confirmed').length || 0;
      const totalRooms = rooms?.length || 0;
      const avgRating = rooms?.length ? (rooms.reduce((sum: number, r: any) => sum + (r.avg_rating || 0), 0) / rooms.length) : 0;

      return {
        total_bookings: totalBookings,
        confirmed_bookings: confirmedBookings,
        total_rooms: totalRooms,
        avg_rating: Math.round(avgRating * 100) / 100,
      };
    } catch (error) {
      logger.error(`Exception in getUserStats: ${error}`);
      throw error;
    }
  }

  /**
   * Upgrade user role to HOST
   */
  async upgradeToHost(userId: string, businessName: string, businessPhone: string): Promise<UserProfile | null> {
    try {
      if (!businessName || businessName.length < 3) {
        throw new Error('Business name must be at least 3 characters');
      }

      const { data, error } = await supabaseAdmin
        .from('users')
        .update({
          role: 'HOST',
          business_name: businessName,
          business_phone: businessPhone,
        })
        .eq('id', userId)
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .single();

      if (error) {
        logger.error(`Error upgrading to HOST: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User upgraded to HOST: user_id=${userId}`);
      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in upgradeToHost: ${error}`);
      throw error;
    }
  }

  /**
   * Search users (admin only)
   */
  async searchUsers(query: string, limit: number = 20, offset: number = 0): Promise<UserProfile[]> {
    try {
      let baseQuery = supabaseAdmin
        .from('users')
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .range(offset, offset + limit - 1);

      if (query) {
        baseQuery = baseQuery.or(`name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`);
      }

      const { data, error } = await baseQuery;

      if (error) {
        logger.error(`Error searching users: ${error.message}`);
        throw new Error(error.message);
      }

      return data as UserProfile[];
    } catch (error) {
      logger.error(`Exception in searchUsers: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] List all users with pagination and filtering
   */
  async adminListUsers(
    filters?: { role?: string; status?: 'active' | 'inactive'; search?: string },
    limit: number = 20,
    offset: number = 0,
  ): Promise<{ users: UserProfile[]; total: number }> {
    try {
      // Build count query
      let countQuery = supabaseAdmin.from('users').select('id', { count: 'exact', head: true });
      if (filters?.role) {
        countQuery = countQuery.eq('role', filters.role);
      }
      if (filters?.status === 'active') {
        countQuery = countQuery.eq('is_active', true);
      } else if (filters?.status === 'inactive') {
        countQuery = countQuery.eq('is_active', false);
      }
      if (filters?.search) {
        countQuery = countQuery.or(
          `name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`,
        );
      }

      const { count } = await countQuery;

      // Build data query
      let dataQuery = supabaseAdmin
        .from('users')
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (filters?.role) {
        dataQuery = dataQuery.eq('role', filters.role);
      }
      if (filters?.status === 'active') {
        dataQuery = dataQuery.eq('is_active', true);
      } else if (filters?.status === 'inactive') {
        dataQuery = dataQuery.eq('is_active', false);
      }
      if (filters?.search) {
        dataQuery = dataQuery.or(
          `name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`,
        );
      }

      const { data, error } = await dataQuery;

      if (error) {
        logger.error(`Error listing users: ${error.message}`);
        throw new Error(error.message);
      }

      return {
        users: data as UserProfile[],
        total: count || 0,
      };
    } catch (error) {
      logger.error(`Exception in adminListUsers: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] Update user (role, status, etc.)
   */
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
      const { data, error } = await supabaseAdmin
        .from('users')
        .update({
          ...(updates.role && { role: updates.role }),
          ...(updates.is_active !== undefined && { is_active: updates.is_active }),
          ...(updates.name && { name: updates.name }),
          ...(updates.email && { email: updates.email }),
          ...(updates.phone && { phone: updates.phone }),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .single();

      if (error) {
        logger.error(`Error updating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User updated: user_id=${userId}, updates=${JSON.stringify(updates)}`);
      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in adminUpdateUser: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] Trigger password reset email for user
   * Returns temporary reset token/link sent to email
   */
  async adminResetUserPassword(userId: string, userEmail: string): Promise<{ success: boolean; message: string }> {
    try {
      // Use Supabase admin API to generate a recovery link (sends password reset email)
      const { error } = await (supabaseAdmin.auth.admin as any).generateLink({
        type: 'recovery',
        email: userEmail,
      });

      if (error) {
        logger.error(`Error resetting password: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Password reset email sent: user_id=${userId}, email=${userEmail}`);
      return {
        success: true,
        message: `Password reset email sent to ${userEmail}. User has 1 hour to click the link and set a new password.`,
      };
    } catch (error) {
      logger.error(`Exception in adminResetUserPassword: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] Set a temporary password for user (generates random 12-char password)
   * Returns the temporary password (admin should share with user out-of-band)
   */
  async adminSetTemporaryPassword(userId: string, userAuthId: string): Promise<{ temporary_password: string }> {
    try {
      // Generate random temporary password
      const tempPassword = Math.random().toString(36).slice(-12).toUpperCase() + '123!';

      // Update Supabase auth user password
      const { error } = await supabaseAdmin.auth.admin.updateUserById(userAuthId, {
        password: tempPassword,
      });

      if (error) {
        logger.error(`Error setting temporary password: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`Temporary password set for user: user_id=${userId}`);
      return { temporary_password: tempPassword };
    } catch (error) {
      logger.error(`Exception in adminSetTemporaryPassword: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] Soft-delete user (mark as inactive, preserve data)
   */
  async adminDeactivateUser(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const { error } = await supabaseAdmin
        .from('users')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) {
        logger.error(`Error deactivating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User deactivated: user_id=${userId}`);
      return {
        success: true,
        message: `User ${userId} has been deactivated.`,
      };
    } catch (error) {
      logger.error(`Exception in adminDeactivateUser: ${error}`);
      throw error;
    }
  }

  /**
   * [ADMIN] Restore a deactivated user
   */
  async adminReactivateUser(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('users')
        .update({ is_active: true, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select(`
          id, name, email, phone, profile_picture_url, role, is_active,
          business_name, business_phone, payout_preference, preferred_language,
          two_factor_enabled, referral_credits, last_login, created_at
        `)
        .single();

      if (error) {
        logger.error(`Error reactivating user: ${error.message}`);
        throw new Error(error.message);
      }

      logger.info(`User reactivated: user_id=${userId}`);
      return data as UserProfile;
    } catch (error) {
      logger.error(`Exception in adminReactivateUser: ${error}`);
      throw error;
    }
  }
}

export default new UsersService();
