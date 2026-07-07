import { Response, NextFunction } from 'express';
import favoritesService from '../services/favorites.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';

/**
 * Get all favorites for user
 * GET /api/v1/favorites
 */
export const getFavorites = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const favorites = await favoritesService.getFavorites(req.user.id);
    
    res.status(200).json({
      success: true,
      data: favorites,
    });
  } catch (err: any) {
    logger.error(`Get favorites error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve favorites', error: err.message });
  }
};

/**
 * Add item to favorites
 * POST /api/v1/favorites
 */
export const addFavorite = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { type, item_id } = req.body;

    if (!type || !item_id) {
      res.status(400).json({ message: 'Missing type or item_id' });
      return;
    }

    const favorite = await favoritesService.addFavorite(req.user.id, type, parseInt(item_id));

    res.status(201).json({
      success: true,
      data: favorite,
      message: 'Added to favorites',
    });
  } catch (err: any) {
    logger.error(`Add favorite error: ${err.message}`);
    res.status(500).json({ message: 'Failed to add to favorites', error: err.message });
  }
};

/**
 * Remove item from favorites
 * DELETE /api/v1/favorites/:type/:itemId
 */
export const removeFavorite = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const { type, itemId } = req.params;

    if (!type || !itemId) {
      res.status(400).json({ message: 'Missing type or itemId' });
      return;
    }

    await favoritesService.removeFavorite(req.user.id, type, parseInt(itemId));

    res.status(200).json({
      success: true,
      message: 'Removed from favorites',
    });
  } catch (err: any) {
    logger.error(`Remove favorite error: ${err.message}`);
    res.status(500).json({ message: 'Failed to remove from favorites', error: err.message });
  }
};
