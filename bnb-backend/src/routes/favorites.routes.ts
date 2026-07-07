import express, { Router } from 'express';
import { getFavorites, addFavorite, removeFavorite } from '../controllers/favorites.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router: Router = express.Router();

// All favorites routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/favorites
 * Get all favorites for user
 */
router.get('/', getFavorites);

/**
 * POST /api/v1/favorites
 * Add item to favorites
 */
router.post('/', addFavorite);

/**
 * DELETE /api/v1/favorites/:type/:itemId
 * Remove item from favorites
 */
router.delete('/:type/:itemId', removeFavorite);

export default router;
