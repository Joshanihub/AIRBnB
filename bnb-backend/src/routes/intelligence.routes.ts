import { Router } from 'express';
import * as intelligenceController from '../controllers/intelligence.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireFeature } from '../middleware/subscription.middleware';

const router = Router();

// Client-side flagship feature
router.get("/client/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_CLIENT'), intelligenceController.getClientInsights);

// Admin-side flagship feature
router.get("/admin/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_ADMIN'), intelligenceController.getAdminInsights);

export default router;
