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
