import { Router } from 'express';
import { 
  getFeaturedContent, 
  getPopularContent, 
  submitRankingFeedback,
  initializeRankingSystem 
} from '../controllers/ranking.controller.js';

const router = Router();

// Initialize ranking system on startup
initializeRankingSystem();

// Get popular content (stays or experiences)
router.get('/popular', getPopularContent);

// Get featured content (stays or experiences)
router.get('/featured', getFeaturedContent);

// Submit ranking feedback
router.post('/feedback', submitRankingFeedback);

export default router;
