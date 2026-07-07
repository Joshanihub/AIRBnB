import express, { Router, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { recommendationsService } from '../services/recommendations.service.js';
import logger from '../utils/logger.js';

const router: Router = express.Router();

/**
 * GET /api/v1/recommendations
 * Get personalised room recommendations for the authenticated user.
 * Requires authentication — derives signals from their booking history.
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const limit = Math.min(parseInt(req.query.limit as string) || 6, 12);

    const rooms = await recommendationsService.getRecommendedRooms(userId, limit);
    res.status(200).json({ success: true, data: rooms });
  } catch (error: any) {
    logger.error(`Recommendations error: ${error.message}`, { error });
    res.status(500).json({ success: false, error: 'Failed to fetch recommendations' });
  }
});

export default router;
