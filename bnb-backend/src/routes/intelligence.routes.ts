import { Router } from 'express';
import { Role } from '@prisma/client';
import * as intelligenceController from '../controllers/intelligence.controller.js';
import { authenticate as authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { requireFeature } from '../middleware/subscription.middleware.js';

const router = Router();

// Client-side flagship feature
router.get("/client/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_CLIENT'), intelligenceController.getClientInsights);

// Admin-side flagship feature
router.get("/admin/:roomId", authMiddleware, requireFeature('SMART_STAY_INTELLIGENCE_ADMIN'), intelligenceController.getAdminInsights);

// AI assistant (context-aware and DB-backed)
router.post('/assistant/chat', authMiddleware, intelligenceController.assistantChat);

// AI recommendations (personalized)
router.get('/assistant/recommendations', authMiddleware, intelligenceController.getAiRecommendations);

// AI for hosts
router.get('/assistant/host-insights', authMiddleware, requireRole([Role.HOST]), intelligenceController.getAiHostInsights);
router.post('/assistant/host-description', authMiddleware, requireRole([Role.HOST]), intelligenceController.generateHostDescription);

// AI for super admin
router.get('/assistant/admin-insights', authMiddleware, requireRole([Role.SUPER_ADMIN]), intelligenceController.getAiAdminInsights);

export default router;
