/**
 * Enhanced Localization Controller
 * Comprehensive internationalization (i18n) and localization (l10n) features
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { EnhancedLocalizationService } from '../services/enhanced-localization.service.js';
import logger from '../utils/logger.js';

const localizationService = new EnhancedLocalizationService();

// LOCALE MANAGEMENT

// Get supported locales
export const getSupportedLocales = async (req: Request, res: Response) => {
  try {
    const locales = localizationService.getSupportedLocales();

    res.json({
      success: true,
      locales
    });
  } catch (error: any) {
    logger.error('Failed to get supported locales', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get supported locales' });
  }
};

// Get locale by code
export const getLocaleByCode = async (req: Request, res: Response) => {
  try {
    const { code } = req.params;

    if (!code) {
      return res.status(400).json({ error: 'Locale code is required' });
    }

    const locale = localizationService.getLocaleByCode(code);

    if (!locale) {
      return res.status(404).json({ error: 'Locale not found' });
    }

    res.json({
      success: true,
      locale
    });
  } catch (error: any) {
    logger.error('Failed to get locale by code', {
      error: error.message,
      code: req.params.code
    });
    res.status(500).json({ error: 'Failed to get locale' });
  }
};

// Detect user's preferred locale
export const detectUserLocale = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const acceptLanguageHeader = req.headers['accept-language'];

    const detectedLocale = await localizationService.detectUserLocale(userId, acceptLanguageHeader);

    res.json({
      success: true,
      detectedLocale
    });
  } catch (error: any) {
    logger.error('Failed to detect user locale', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to detect user locale' });
  }
};

// USER LOCALIZATION SETTINGS

// Get user localization settings
export const getUserLocalizationSettings = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const settings = await localizationService.getUserLocalizationSettings(userId);

    res.json({
      success: true,
      settings
    });
  } catch (error: any) {
    logger.error('Failed to get user localization settings', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get localization settings' });
  }
};

// Update user localization settings
export const updateUserLocalizationSettings = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const settings = req.body;

    const updatedSettings = await localizationService.updateUserLocalizationSettings(userId, settings);

    res.json({
      success: true,
      settings: updatedSettings,
      message: 'Localization settings updated successfully'
    });
  } catch (error: any) {
    logger.error('Failed to update localization settings', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to update localization settings' });
  }
};

// TRANSLATIONS

// Get translation
export const getTranslation = async (req: Request, res: Response) => {
  try {
    const { key, locale, context } = req.query;
    const { tokens } = req.body;

    if (!key || !locale) {
      return res.status(400).json({ error: 'Key and locale are required' });
    }

    const translation = await localizationService.getTranslation(
      key as string,
      locale as string,
      context as string
    );

    res.json({
      success: true,
      translation
    });
  } catch (error: any) {
    logger.error('Failed to get translation', {
      error: error.message,
      key: req.query.key,
      locale: req.query.locale
    });
    res.status(500).json({ error: 'Failed to get translation' });
  }
};

// Get multiple translations
export const getTranslations = async (req: Request, res: Response) => {
  try {
    const { keys, locale, context } = req.body;

    if (!Array.isArray(keys) || !locale) {
      return res.status(400).json({ error: 'Keys array and locale are required' });
    }

    const translations = await localizationService.getTranslations(keys, locale, context);

    res.json({
      success: true,
      translations
    });
  } catch (error: any) {
    logger.error('Failed to get translations', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get translations' });
  }
};

// Add or update translation (Admin only)
export const addTranslation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { key, value, locale, context, metadata } = req.body;

    if (!key || !value || !locale) {
      return res.status(400).json({ error: 'Key, value, and locale are required' });
    }

    const translation = await localizationService.addTranslation(key, value, locale, context, metadata);

    res.status(201).json({
      success: true,
      translation,
      message: 'Translation added successfully'
    });
  } catch (error: any) {
    logger.error('Failed to add translation', {
      error: error.message,
      key: req.body.key,
      locale: req.body.locale
    });
    res.status(500).json({ error: 'Failed to add translation' });
  }
};

// FORMATTING

// Format date
export const formatDate = async (req: Request, res: Response) => {
  try {
    const { date, locale, format } = req.body;

    if (!date || !locale) {
      return res.status(400).json({ error: 'Date and locale are required' });
    }

    const dateObj = new Date(date);
    const formattedDate = localizationService.formatDate(dateObj, locale, format);

    res.json({
      success: true,
      formattedDate
    });
  } catch (error: any) {
    logger.error('Failed to format date', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to format date' });
  }
};

// Format time
export const formatTime = async (req: Request, res: Response) => {
  try {
    const { date, locale, format } = req.body;

    if (!date || !locale) {
      return res.status(400).json({ error: 'Date and locale are required' });
    }

    const dateObj = new Date(date);
    const formattedTime = localizationService.formatTime(dateObj, locale, format);

    res.json({
      success: true,
      formattedTime
    });
  } catch (error: any) {
    logger.error('Failed to format time', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to format time' });
  }
};

// Format number
export const formatNumber = async (req: Request, res: Response) => {
  try {
    const { number, locale } = req.body;

    if (number === undefined || !locale) {
      return res.status(400).json({ error: 'Number and locale are required' });
    }

    const formattedNumber = localizationService.formatNumber(parseFloat(number), locale);

    res.json({
      success: true,
      formattedNumber
    });
  } catch (error: any) {
    logger.error('Failed to format number', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to format number' });
  }
};

// Format currency
export const formatCurrency = async (req: Request, res: Response) => {
  try {
    const { amount, locale, currency } = req.body;

    if (amount === undefined || !locale) {
      return res.status(400).json({ error: 'Amount and locale are required' });
    }

    const formattedCurrency = localizationService.formatCurrency(parseFloat(amount), locale, currency);

    res.json({
      success: true,
      formattedCurrency
    });
  } catch (error: any) {
    logger.error('Failed to format currency', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to format currency' });
  }
};

// STATISTICS

// Get localization statistics (Admin only)
export const getLocalizationStatistics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const statistics = await localizationService.getLocalizationStatistics();

    res.json({
      success: true,
      statistics
    });
  } catch (error: any) {
    logger.error('Failed to get localization statistics', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get localization statistics' });
  }
};

// BULK OPERATIONS

// Import translations (Admin only)
export const importTranslations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { translations } = req.body;

    if (!Array.isArray(translations)) {
      return res.status(400).json({ error: 'Translations array is required' });
    }

    const results = [];

    for (const translationData of translations) {
      try {
        const translation = await localizationService.addTranslation(
          translationData.key,
          translationData.value,
          translationData.locale,
          translationData.context,
          translationData.metadata
        );
        results.push({ success: true, translation });
      } catch (error: any) {
        results.push({ 
          success: false, 
          error: error.message,
          key: translationData.key,
          locale: translationData.locale
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;

    res.json({
      success: true,
      results: {
        total: results.length,
        successCount,
        failureCount,
        details: results
      },
      message: `Imported ${successCount} translations, ${failureCount} failed`
    });
  } catch (error: any) {
    logger.error('Failed to import translations', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to import translations' });
  }
};

// Export translations (Admin only)
export const exportTranslations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { locale, format = 'json' } = req.query;

    // This would typically query the database for all translations
    // For now, return a placeholder response
    const exportData = {
      locale: locale || 'all',
      format,
      timestamp: new Date().toISOString(),
      translations: [
        {
          key: 'welcome',
          value: 'Welcome',
          locale: 'en',
          context: 'general'
        },
        {
          key: 'goodbye',
          value: 'Goodbye',
          locale: 'en',
          context: 'general'
        }
      ]
    };

    if (format === 'csv') {
      // Set CSV content type
      res.set('Content-Type', 'text/csv');
      res.attachment('translations.csv');
      
      // Convert to CSV format
      const csvHeader = 'key,value,locale,context\n';
      const csvData = exportData.translations
        .map(t => `${t.key},${t.value},${t.locale},${t.context || ''}`)
        .join('\n');
      
      res.send(csvHeader + csvData);
    } else {
      // Return JSON
      res.json({
        success: true,
        exportData
      });
    }
  } catch (error: any) {
    logger.error('Failed to export translations', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to export translations' });
  }
};
