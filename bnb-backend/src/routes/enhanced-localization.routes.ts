/**
 * Enhanced Localization Routes
 * Comprehensive internationalization (i18n) and localization (l10n) features
 */

import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import {
  getSupportedLocales,
  getLocaleByCode,
  detectUserLocale,
  getUserLocalizationSettings,
  updateUserLocalizationSettings,
  getTranslation,
  getTranslations,
  addTranslation,
  formatDate,
  formatTime,
  formatNumber,
  formatCurrency,
  getLocalizationStatistics,
  importTranslations,
  exportTranslations
} from '../controllers/enhanced-localization.controller.js';

const router = Router();

// LOCALE MANAGEMENT (Public)
router.get('/locales', getSupportedLocales);
router.get('/locales/:code', getLocaleByCode);

// USER LOCALIZATION
router.get('/detect-locale', authenticate, detectUserLocale);
router.get('/settings', authenticate, getUserLocalizationSettings);
router.put('/settings', authenticate, updateUserLocalizationSettings);

// TRANSLATIONS
router.get('/translate', getTranslation);
router.post('/translate/batch', getTranslations);
router.post('/translations', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), addTranslation);

// FORMATTING
router.post('/format/date', formatDate);
router.post('/format/time', formatTime);
router.post('/format/number', formatNumber);
router.post('/format/currency', formatCurrency);

// STATISTICS (Admin only)
router.get('/statistics', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), getLocalizationStatistics);

// BULK OPERATIONS (Admin only)
router.post('/import', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), importTranslations);
router.get('/export', requireRole([Role.ADMIN, Role.SUPER_ADMIN]), exportTranslations);

export default router;
