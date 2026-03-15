/**
 * Enhanced Accessibility Routes
 * WCAG 2.1 AA compliance and accessibility features
 */

import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import {
  getUserAccessibilitySettings,
  updateUserAccessibilitySettings,
  performAccessibilityAudit,
  getAccessibilityReport,
  getAccessibilityGuidelines,
  generateAccessibilityCSS,
  validateAccessibilityCompliance,
  getAccessibilityStatistics
} from '../controllers/enhanced-accessibility.controller.js';

const router = Router();

// Apply authentication to all routes except public ones
router.use(authenticate);

// USER ACCESSIBILITY SETTINGS
router.get('/settings', getUserAccessibilitySettings);
router.put('/settings', updateUserAccessibilitySettings);

// ACCESSIBILITY AUDITS
router.post('/audit', performAccessibilityAudit);
router.get('/report', getAccessibilityReport);

// ACCESSIBILITY GUIDELINES (Public)
router.get('/guidelines', getAccessibilityGuidelines);

// ACCESSIBILITY HELPERS
router.get('/css', generateAccessibilityCSS);
router.post('/validate', validateAccessibilityCompliance);

// ADMIN STATISTICS
router.get('/statistics', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), getAccessibilityStatistics);

export default router;
