import { Router } from 'express';
import * as intelligenceController from '../controllers/intelligence.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';
import { requireFeature } from '../middleware/subscription.middleware.js';

const router = Router();

// Client-side flagship feature
router.get("/client/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_CLIENT'), intelligenceController.getClientInsights);

// Admin-side flagship feature
router.get("/admin/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_ADMIN'), intelligenceController.getAdminInsights);

export default router;
