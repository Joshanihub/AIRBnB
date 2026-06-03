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
  async getUserProfile(userId: number): Promise<UserProfile | null> {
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
    userId: number,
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
  async updateTwoFactor(userId: number, enabled: boolean): Promise<boolean> {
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
  async updateLastLogin(userId: number): Promise<void> {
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
  async deactivateAccount(userId: number): Promise<boolean> {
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
  async getUserStats(userId: number): Promise<any> {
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
  async upgradeToHost(userId: number, businessName: string, businessPhone: string): Promise<UserProfile | null> {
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
}

export default new UsersService();
