import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import usersService from '../services/users.service.js';
import logger from '../utils/logger.js';

/**
 * GET /api/v1/users/profile
 * Get current user profile
 */
export async function getUserProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await usersService.getUserProfile(req.user.id);

    if (!profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json(profile);
  } catch (error) {
    logger.error(`Error in getUserProfile: ${error}`);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
}

/**
 * GET /api/v1/users/:userId/profile
 * Get another user's profile (public info)
 */
export async function getPublicUserProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const profile = await usersService.getUserProfile(parseInt(userId));

    if (!profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Don't expose sensitive data for public profiles
    const publicProfile = {
      id: profile.id,
      name: profile.name,
      profile_picture_url: profile.profile_picture_url,
      role: profile.role,
      business_name: profile.business_name,
      created_at: profile.created_at,
    };

    res.status(200).json(publicProfile);
  } catch (error) {
    logger.error(`Error in getPublicUserProfile: ${error}`);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
}

/**
 * PATCH /api/v1/users/profile
 * Update user profile
 */
export async function updateUserProfile(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { name, phone, profile_picture_url, business_name, business_phone, payout_preference, preferred_language } = req.body;

    const updates = {
      ...(name && { name }),
      ...(phone && { phone }),
      ...(profile_picture_url && { profile_picture_url }),
      ...(business_name && { business_name }),
      ...(business_phone && { business_phone }),
      ...(payout_preference && { payout_preference }),
      ...(preferred_language && { preferred_language }),
    };

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    const updated = await usersService.updateUserProfile(req.user.id, updates);

    if (!updated) {
      res.status(500).json({ error: 'Failed to update profile' });
      return;
    }

    logger.info(`Profile updated for user: ${req.user.id}`);
    res.status(200).json(updated);
  } catch (error: any) {
    logger.error(`Error in updateUserProfile: ${error.message}`);
    res.status(400).json({ error: error.message || 'Failed to update profile' });
  }
}

/**
 * POST /api/v1/users/upgrade-to-host
 * Upgrade user account to HOST
 */
export async function upgradeToHost(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { business_name, business_phone } = req.body;

    if (!business_name || !business_phone) {
      res.status(400).json({ error: 'business_name and business_phone are required' });
      return;
    }

    const updated = await usersService.upgradeToHost(req.user.id, business_name, business_phone);

    if (!updated) {
      res.status(500).json({ error: 'Failed to upgrade account' });
      return;
    }

    logger.info(`Account upgraded to HOST: ${req.user.id}`);
    res.status(200).json({ message: 'Successfully upgraded to HOST', user: updated });
  } catch (error: any) {
    logger.error(`Error in upgradeToHost: ${error.message}`);
    res.status(400).json({ error: error.message || 'Failed to upgrade account' });
  }
}

/**
 * GET /api/v1/users/stats
 * Get user booking and hosting stats
 */
export async function getUserStats(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const stats = await usersService.getUserStats(req.user.id);

    res.status(200).json(stats);
  } catch (error) {
    logger.error(`Error in getUserStats: ${error}`);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

/**
 * PATCH /api/v1/users/two-factor
 * Enable/disable two-factor authentication
 */
export async function updateTwoFactor(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { enabled } = req.body;

    if (typeof enabled !== 'boolean') {
      res.status(400).json({ error: 'enabled must be a boolean' });
      return;
    }

    await usersService.updateTwoFactor(req.user.id, enabled);

    logger.info(`2FA updated for user: ${req.user.id}`);
    res.status(200).json({ message: `Two-factor authentication ${enabled ? 'enabled' : 'disabled'}` });
  } catch (error) {
    logger.error(`Error in updateTwoFactor: ${error}`);
    res.status(500).json({ error: 'Failed to update 2FA' });
  }
}

/**
 * DELETE /api/v1/users/account
 * Deactivate user account
 */
export async function deactivateAccount(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    await usersService.deactivateAccount(req.user.id);

    logger.info(`Account deactivated: ${req.user.id}`);
    res.status(200).json({ message: 'Account deactivated successfully' });
  } catch (error) {
    logger.error(`Error in deactivateAccount: ${error}`);
    res.status(500).json({ error: 'Failed to deactivate account' });
  }
}

/**
 * GET /api/v1/users/search
 * Search users (admin only)
 */
export async function searchUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id || req.user.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const { q, limit = '20', offset = '0' } = req.query;

    const results = await usersService.searchUsers(
      (q as string) || '',
      Math.min(parseInt(limit as string) || 20, 100),
      parseInt(offset as string) || 0
    );

    res.status(200).json(results);
  } catch (error) {
    logger.error(`Error in searchUsers: ${error}`);
    res.status(500).json({ error: 'Failed to search users' });
  }
}

/**
 * GET /api/v1/admin/users
 * [ADMIN] List all users with pagination
 */
export async function adminListUsers(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { role, status, search, limit = '20', offset = '0' } = req.query;

    const result = await usersService.adminListUsers(
      {
        role: role as string | undefined,
        status: (status as 'active' | 'inactive') || undefined,
        search: search as string | undefined,
      },
      Math.min(parseInt(limit as string) || 20, 100),
      Math.max(parseInt(offset as string) || 0, 0)
    );

    res.status(200).json(result);
  } catch (error) {
    logger.error(`Error in adminListUsers: ${error}`);
    res.status(500).json({ error: 'Failed to list users' });
  }
}

/**
 * GET /api/v1/admin/users/:userId
 * [ADMIN] Get single user details
 */
export async function adminGetUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const profile = await usersService.getUserProfile(parseInt(userId));

    if (!profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json(profile);
  } catch (error) {
    logger.error(`Error in adminGetUser: ${error}`);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
}

/**
 * PATCH /api/v1/admin/users/:userId
 * [ADMIN] Update user (role, status, etc.)
 */
export async function adminUpdateUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;
    const { role, is_active, name, email, phone } = req.body;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    // Validate role if provided
    if (role && !['CLIENT', 'HOST', 'ADMIN', 'STAFF', 'GATEKEEPER', 'SUPER_ADMIN'].includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const updated = await usersService.adminUpdateUser(parseInt(userId), {
      role,
      is_active,
      name,
      email,
      phone,
    });

    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    logger.info(`[ADMIN] User updated: ${userId}`);
    res.status(200).json(updated);
  } catch (error) {
    logger.error(`Error in adminUpdateUser: ${error}`);
    res.status(500).json({ error: 'Failed to update user' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/reset-password
 * [ADMIN] Send password reset email to user
 */
export async function adminResetUserPassword(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    // Get user to find email
    const user = await usersService.getUserProfile(parseInt(userId));

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const result = await usersService.adminResetUserPassword(parseInt(userId), user.email);

    logger.info(`[ADMIN] Password reset triggered for user: ${userId}`);
    res.status(200).json(result);
  } catch (error) {
    logger.error(`Error in adminResetUserPassword: ${error}`);
    res.status(500).json({ error: 'Failed to reset password' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/set-temporary-password
 * [ADMIN] Generate and set a temporary password
 */
export async function adminSetTemporaryPassword(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    // Get user to find Supabase auth ID
    const { data: user, error: getError } = await (await import('../config/supabase.js')).default.auth.admin.listUsers();

    if (getError) {
      throw new Error(getError.message);
    }

    // This is a simplified approach - in production, you'd link users.id with auth user IDs
    // For now, we'll use the pattern from the seed script
    const profile = await usersService.getUserProfile(parseInt(userId));

    if (!profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Find matching auth user by email
    const authUser = user?.users.find((u) => u.email === profile.email);

    if (!authUser) {
      res.status(404).json({ error: 'Auth user not found' });
      return;
    }

    const result = await usersService.adminSetTemporaryPassword(parseInt(userId), authUser.id);

    logger.info(`[ADMIN] Temporary password set for user: ${userId}`);
    res.status(200).json({
      message: 'Temporary password generated. Share this securely with the user.',
      ...result,
    });
  } catch (error) {
    logger.error(`Error in adminSetTemporaryPassword: ${error}`);
    res.status(500).json({ error: 'Failed to set temporary password' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/deactivate
 * [ADMIN] Deactivate a user account
 */
export async function adminDeactivateUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const result = await usersService.adminDeactivateUser(parseInt(userId));

    logger.info(`[ADMIN] User deactivated: ${userId}`);
    res.status(200).json(result);
  } catch (error) {
    logger.error(`Error in adminDeactivateUser: ${error}`);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
}

/**
 * POST /api/v1/admin/users/:userId/reactivate
 * [ADMIN] Reactivate a deactivated user account
 */
export async function adminReactivateUser(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const result = await usersService.adminReactivateUser(parseInt(userId));

    if (!result) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    logger.info(`[ADMIN] User reactivated: ${userId}`);
    res.status(200).json(result);
  } catch (error) {
    logger.error(`Error in adminReactivateUser: ${error}`);
    res.status(500).json({ error: 'Failed to reactivate user' });
  }
}
