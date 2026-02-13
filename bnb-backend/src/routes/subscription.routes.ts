import { Router } from 'express';
import * as subController from '../controllers/subscription.controller.js';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// Public callback endpoint for M-Pesa recurring subscription billing.
router.post("/mpesa/callback", subController.handleSubscriptionMpesaCallback);

// Host and Admin Subscription Endpoints
// All these routes require authentication
router.use(authenticate);

// General endpoints
router.get("/me", subController.getMySubscription);
router.get("/plans", subController.getPlans);
router.get("/history", subController.getSubscriptionHistory);
router.get("/usage", subController.getUsageStats);

// Subscription Lifecycle
router.post("/subscribe", subController.subscribe);
router.post("/upgrade", subController.upgradeSubscription);
router.post("/downgrade", subController.downgradeSubscription);
router.post("/cancel", subController.cancelSubscription);
router.post("/resume", subController.resumeSubscription);
router.post("/payments/initiate", subController.initiateSubscriptionPayment);
router.post("/payments/retry", subController.retrySubscriptionPayment);
router.get("/payments/:subscription_id", subController.getSubscriptionPayments);

// Upgrades/Downgrades Discovery
router.get("/available-upgrades", subController.getAvailableUpgrades);
router.get("/available-downgrades", subController.getAvailableDowngrades);

// Role-restricted management (Super Admins can view anyone's usage - would need updated controller)
router.get("/admin/usage", requireRole([Role.SUPER_ADMIN, Role.HOST]), subController.getUsageStats);

export default router;
