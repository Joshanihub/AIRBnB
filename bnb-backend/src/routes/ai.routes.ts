import { Router } from 'express';
import {
  getAIFeatures,
  updateAIFeatureStatus,
  getFraudAlerts,
  updateFraudAlertStatus,
  createFraudAlert,
  getPricingInsights,
  applyPricingInsight,
  rejectPricingInsight,
  createPricingInsight,
  getAIStatistics
} from '../controllers/ai.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All AI routes require admin access
router.use(authenticate);
router.use(requireRole(['SUPER_ADMIN', 'ADMIN']));

// AI Features
router.get('/features', getAIFeatures);
router.put('/features/:id/status', updateAIFeatureStatus);

// Fraud Alerts
router.get('/fraud-alerts', getFraudAlerts);
router.put('/fraud-alerts/:id/status', updateFraudAlertStatus);
router.post('/fraud-alerts', createFraudAlert);

// Pricing Insights
router.get('/pricing-insights', getPricingInsights);
router.put('/pricing-insights/:id/apply', applyPricingInsight);
router.put('/pricing-insights/:id/reject', rejectPricingInsight);
router.post('/pricing-insights', createPricingInsight);

// Statistics
router.get('/statistics', getAIStatistics);

export default router;
