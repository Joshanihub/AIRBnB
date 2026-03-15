/**
 * Enhanced Subscription Routes
 * Advanced subscription management and monetization features
 */

import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import {
  getSubscriptionAnalytics,
  getRevenueForecast,
  createSubscriptionPlan,
  getSubscriptionRecommendations,
  processSubscriptionUpgrade,
  purchaseAddOn,
  getUserAddOns,
  cancelAddOn,
  getAvailableAddOns,
  getSubscriptionInvoices,
  downloadInvoice,
  getDetailedUsageStats,
  getBillingMethods,
  addBillingMethod,
  deleteBillingMethod
} from '../controllers/enhanced-subscription.controller.js';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

// SUBSCRIPTION ANALYTICS (Admin only)
router.get('/analytics', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), getSubscriptionAnalytics);
router.get('/revenue-forecast', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), getRevenueForecast);

// PLAN MANAGEMENT (Admin only)
router.post('/plans', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), createSubscriptionPlan);

// SUBSCRIPTION RECOMMENDATIONS
router.get('/recommendations', getSubscriptionRecommendations);

// SUBSCRIPTION UPGRADES
router.post('/upgrade', processSubscriptionUpgrade);

// ADD-ON MANAGEMENT
router.get('/addons/available', getAvailableAddOns);
router.post('/addons/purchase', purchaseAddOn);
router.get('/addons', getUserAddOns);
router.delete('/addons/:addonId', cancelAddOn);

// BILLING AND INVOICES
router.get('/invoices', getSubscriptionInvoices);
router.get('/invoices/:paymentId', downloadInvoice);

// USAGE MONITORING
router.get('/usage', getDetailedUsageStats);

// BILLING METHODS
router.get('/billing-methods', getBillingMethods);
router.post('/billing-methods', addBillingMethod);
router.delete('/billing-methods/:methodId', deleteBillingMethod);

export default router;
