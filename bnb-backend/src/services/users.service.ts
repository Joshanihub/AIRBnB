import logger from '../utils/logger.js';
import { prisma } from './prisma.service.js';
import { Role } from '../generated/prisma/index.js';
import authService from './auth.service.js';
import { adminResetUserPassword } from './auth-password.service.js';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  profile_picture_url: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'SUPER_ADMIN' | 'GATEKEEPER' | 'STAFF';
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
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      profile_picture_url: data.avatar || '',
      role: data.role,
      is_active: data.is_active ?? true,
      two_factor_enabled: false, // Can be added to schema later
      created_at: data.created_at?.toISOString() || new Date().toISOString(),
    };
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const user = await prisma.users.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      if (!user) {
        logger.warn(`User not found: ${userId}`);
        return null;
      }

      return this.formatProfile(user);
    } catch (error) {
      logger.error(`Exception in getUserProfile: ${error}`);
      return null;
    }
  }

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    try {
      const user = await prisma.users.findUnique({
        where: { email },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      if (!user) {
        logger.warn(`User not found by email: ${email}`);
        return null;
      }

      return this.formatProfile(user);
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

      const updateData: any = { updated_at: new Date() };

      if (updates.name !== undefined) updateData.name = updates.name;
      if (updates.phone !== undefined) updateData.phone = updates.phone;
      if (updates.profile_picture_url !== undefined) updateData.avatar = updates.profile_picture_url;

      const user = await prisma.users.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      logger.info(`User profile updated: user_id=${userId}`);
      return this.formatProfile(user);
    } catch (error) {
      logger.error(`Exception in updateUserProfile: ${error}`);
      throw error;
    }
  }

  async updateTwoFactor(userId: string, enabled: boolean): Promise<boolean> {
    try {
      // For now, just log. Can add field to schema later
      logger.info(`2FA update requested for user: user_id=${userId}, enabled=${enabled}`);
      return true;
    } catch (error) {
      logger.error(`Exception in updateTwoFactor: ${error}`);
      throw error;
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    try {
      await prisma.users.update({
        where: { id: userId },
        data: { last_login_at: new Date() },
      });
      logger.debug(`Last login updated for user: ${userId}`);
    } catch (error) {
      logger.error(`Exception in updateLastLogin: ${error}`);
    }
  }

  async deactivateAccount(userId: string): Promise<boolean> {
    try {
      await prisma.users.update({
        where: { id: userId },
        data: { is_active: false },
      });
      logger.info(`Account deactivated: user_id=${userId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in deactivateAccount: ${error}`);
      return false;
    }
  }

  async getUserStats(userId: string): Promise<any> {
    try {
      const [bookingsAsGuest, rooms] = await Promise.all([
        prisma.bookings.findMany({
          where: { guest_id: userId },
          select: { id: true, status: true },
        }),
        prisma.rooms.findMany({
          where: { host_id: userId },
          select: { id: true },
        }),
      ]);

      const totalBookings = bookingsAsGuest.length;
      const confirmedBookings = bookingsAsGuest.filter(b => b.status === 'CONFIRMED').length;
      const totalRooms = rooms.length;

      return {
        total_bookings: totalBookings,
        confirmed_bookings: confirmedBookings,
        total_rooms: totalRooms,
        avg_rating: 0, // Can calculate from reviews later
      };
    } catch (error) {
      logger.error(`Exception in getUserStats: ${error}`);
      throw error;
    }
  }

  async upgradeToHost(userId: string, businessName: string, businessPhone: string): Promise<UserProfile | null> {
    try {
      const user = await prisma.users.update({
        where: { id: userId },
        data: { role: Role.HOST },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      logger.info(`User upgraded to HOST: user_id=${userId}`);
      return this.formatProfile(user);
    } catch (error) {
      logger.error(`Exception in upgradeToHost: ${error}`);
      throw error;
    }
  }

  async searchUsers(query: string, limit: number = 20, offset: number = 0): Promise<UserProfile[]> {
    try {
      const users = await prisma.users.findMany({
        where: query ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { phone: { contains: query, mode: 'insensitive' } },
          ],
        } : undefined,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
        take: limit,
        skip: offset,
      });

      return users.map(u => this.formatProfile(u));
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
      const where: any = {};

      if (filters?.role) {
        where.role = filters.role as Role;
      }

      if (filters?.status === 'active') {
        where.is_active = true;
      } else if (filters?.status === 'inactive') {
        where.is_active = false;
      }

      if (filters?.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      const [total, users] = await Promise.all([
        prisma.users.count({ where }),
        prisma.users.findMany({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            role: true,
            is_active: true,
            created_at: true,
          },
          orderBy: { created_at: 'desc' },
          take: limit,
          skip: offset,
        }),
      ]);

      return {
        users: users.map(u => this.formatProfile(u)),
        total,
      };
    } catch (error) {
      logger.error(`Exception in adminListUsers: ${error}`);
      throw error;
    }
  }

  async adminUpdateUser(
    user_id: string,
    updates: {
      role?: string;
      is_active?: boolean;
      name?: string;
      email?: string;
      phone?: string;
    },
  ): Promise<UserProfile | null> {
    try {
      const updateData: any = { updated_at: new Date() };

      if (updates.role) updateData.role = updates.role as Role;
      if (updates.is_active !== undefined) updateData.is_active = updates.is_active;
      if (updates.name) updateData.name = updates.name;
      if (updates.phone) updateData.phone = updates.phone;

      const user = await prisma.users.update({
        where: { id: user_id },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      logger.info(`User updated: user_id=${user_id}`);
      return this.formatProfile(user);
    } catch (error) {
      logger.error(`Exception in adminUpdateUser: ${error}`);
      throw error;
    }
  }

  async adminResetUserPassword(userId: string, userEmail: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await adminResetUserPassword(userId, userEmail, 'system-admin');
      return result;
    } catch (error) {
      logger.error(`Exception in adminResetUserPassword: ${error}`);
      throw error;
    }
  }

  async adminSetTemporaryPassword(userId: string): Promise<{ temporary_password: string }> {
    try {
      const tempPassword = Math.random().toString(36).slice(-12).toUpperCase() + '123!';

      await authService.resetPassword(userId, tempPassword);

      logger.info(`Temporary password set for user: ${userId}`);
      return { temporary_password: tempPassword };
    } catch (error) {
      logger.error(`Exception in adminSetTemporaryPassword: ${error}`);
      throw error;
    }
  }

  async adminDeactivateUser(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      await prisma.users.update({
        where: { id: userId },
        data: { is_active: false },
      });
      return { success: true, message: `User ${userId} has been deactivated.` };
    } catch (error) {
      logger.error(`Exception in adminDeactivateUser: ${error}`);
      throw error;
    }
  }

  async adminReactivateUser(userId: string): Promise<UserProfile | null> {
    try {
      const user = await prisma.users.update({
        where: { id: userId },
        data: { is_active: true },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });
      logger.info(`User reactivated: ${userId}`);
      return this.formatProfile(user);
    } catch (error) {
      logger.error(`Exception in adminReactivateUser: ${error}`);
      return null;
    }
  }
}

export default new UsersService();
