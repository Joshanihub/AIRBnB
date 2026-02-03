import { Router } from 'express';
import * as subController from '../controllers/subscription.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireAuth, requireRole } from '../middleware/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.get("/me", authMiddleware, subController.getMySubscription);
router.get("/plans", subController.getPlans);
router.post("/subscribe", authMiddleware, subController.subscribe);

// Admin usage stats endpoint
router.get("/admin/usage", requireAuth, requireRole([Role.super_admin, Role.host]), subController.getUsageStats);

// Admin upgrade endpoint
router.post("/admin/upgrade", requireAuth, requireRole([Role.super_admin, Role.host]), subController.upgradeSubscription);

// Admin cancel endpoint
router.post("/admin/cancel", requireAuth, requireRole([Role.super_admin, Role.host]), subController.cancelSubscription);

export default router;
