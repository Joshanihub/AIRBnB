import { Router } from 'express';
import * as subController from '../controllers/subscription.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';
import { requireAuth, requireRole } from '../middleware/rbac.middleware.js';
import { Role } from '@prisma/client';
import { cacheMiddleware } from '../middleware/caching.middleware.js';

const router = Router();

router.get("/me", authMiddleware, subController.getMySubscription);
// Apply caching to the public plans endpoint for high performance
router.get("/plans", cacheMiddleware, subController.getPlans);
router.post("/subscribe", authMiddleware, subController.subscribe);

// Admin usage stats endpoint
router.get("/admin/usage", requireAuth, requireRole([Role.SUPER_ADMIN, Role.HOST]), subController.getUsageStats);

// Admin upgrade endpoint
router.post("/admin/upgrade", requireAuth, requireRole([Role.SUPER_ADMIN, Role.HOST]), subController.upgradeSubscription);

// Admin cancel endpoint
router.post("/admin/cancel", requireAuth, requireRole([Role.SUPER_ADMIN, Role.HOST]), subController.cancelSubscription);

// Subscription history endpoint
router.get("/history", authMiddleware, subController.getSubscriptionHistory);

export default router;
