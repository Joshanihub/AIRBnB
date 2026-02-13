/**
 * Promotions API Routes
 * Management of promotional campaigns and assignments
 */

import { Router } from 'express';
import {
  getPromotions,
  createPromotion,
  assignPromotion,
  runPromotionLottery,
  getPromotionAnalytics
} from '../../controllers/promotions.controller.js';

const router = Router();

// Promotion Management
router.get('/', getPromotions);
router.post('/', createPromotion);
router.get('/:id/analytics', getPromotionAnalytics);

// Assignment and Lottery
router.post('/:id/assign', assignPromotion);
router.post('/:id/lottery', runPromotionLottery);

export default router;
