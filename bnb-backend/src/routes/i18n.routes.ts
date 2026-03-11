/**
 * Unified I18n API Routes
 * 
 * Provides a single API gateway for:
 * - Translation (multi-provider with fallback)
 * - Currency conversion (multi-provider with fallback)
 * - Language detection
 * - Provider health status
 * 
 * Architecture: Client → API Gateway → Service → Cache (Redis)
 */

import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { multiProviderTranslationService } from '../services/translation-provider.service';
import { multiProviderCurrencyService } from '../services/currency-provider.service';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Rate limiting
const i18nRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // 200 requests per 15 minutes
  message: {
    success: false,
    error: 'Too many i18n requests, please try again later.'
  }
});

// Apply rate limiting to all routes
router.use(i18nRateLimit);

// ============================================
// TRANSLATION ENDPOINTS
// ============================================

/**
 * @route   POST /api/v1/i18n/translate
 * @desc    Translate text with auto provider fallback
 * @access  Public (with rate limit)
 */
router.post('/translate', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { text, targetLanguage, sourceLanguage } = req.body;
    
    if (!text || !targetLanguage) {
      return res.status(400).json({
        success: false,
        error: 'text and targetLanguage are required'
      });
    }

    const userId = req.user?.id?.toString();
    
    const result = await multiProviderTranslationService.translate({
      text,
      targetLanguage,
      sourceLanguage: sourceLanguage || 'auto'
    }, userId);

    res.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    console.error('[I18n] Translation error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Translation failed'
    });
  }
});

/**
 * @route   POST /api/v1/i18n/translate/batch
 * @desc    Translate multiple texts at once
 * @access  Authenticated
 */
router.post('/translate/batch', authenticate, async (req: Request, res: Response) => {
  try {
    const { requests } = req.body;
    
    if (!Array.isArray(requests) || requests.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'requests array is required'
      });
    }

    if (requests.length > 10) {
      return res.status(400).json({
        success: false,
        error: 'Maximum 10 translations per batch'
      });
    }

    const userId = req.user?.id?.toString();
    
    const results = await multiProviderTranslationService.translateBatch(
      requests,
      userId
    );

    res.json({
      success: true,
      data: results
    });
  } catch (error: any) {
    console.error('[I18n] Batch translation error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Batch translation failed'
    });
  }
});

/**
 * @route   POST /api/v1/i18n/detect-language
 * @desc    Detect the language of a text
 * @access  Public
 */
router.post('/detect-language', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        error: 'text is required'
      });
    }

    const result = await multiProviderTranslationService.detectLanguage(text);

    res.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    console.error('[I18n] Language detection error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Language detection failed'
    });
  }
});

/**
 * @route   GET /api/v1/i18n/languages
 * @desc    Get supported languages
 * @access  Public
 */
router.get('/languages', async (req: Request, res: Response) => {
  try {
    const languages = await multiProviderTranslationService.getSupportedLanguages();
    
    res.json({
      success: true,
      data: languages
    });
  } catch (error: any) {
    console.error('[I18n] Get languages error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get supported languages'
    });
  }
});

// ============================================
// CURRENCY ENDPOINTS
// ============================================

/**
 * @route   GET /api/v1/i18n/currency/rates
 * @desc    Get exchange rates for a base currency
 * @access  Public
 */
router.get('/currency/rates', async (req: Request, res: Response) => {
  try {
    const baseCurrency = (req.query.base as string) || 'USD';
    
    const rates = await multiProviderCurrencyService.getRates(baseCurrency);

    res.json({
      success: true,
      data: {
        base: baseCurrency,
        rates,
        timestamp: new Date()
      }
    });
  } catch (error: any) {
    console.error('[I18n] Get rates error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get exchange rates'
    });
  }
});

/**
 * @route   POST /api/v1/i18n/currency/convert
 * @desc    Convert amount from one currency to another
 * @access  Public
 */
router.post('/currency/convert', async (req: Request, res: Response) => {
  try {
    const { amount, from, to } = req.body;
    
    if (!amount || !from || !to) {
      return res.status(400).json({
        success: false,
        error: 'amount, from, and to are required'
      });
    }

    const result = await multiProviderCurrencyService.convert(
      parseFloat(amount),
      from,
      to
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    console.error('[I18n] Currency conversion error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Currency conversion failed'
    });
  }
});

/**
 * @route   GET /api/v1/i18n/currency/list
 * @desc    Get list of supported currencies
 * @access  Public
 */
router.get('/currency/list', (req: Request, res: Response) => {
  try {
    const currencies = multiProviderCurrencyService.getSupportedCurrencies();
    
    res.json({
      success: true,
      data: currencies
    });
  } catch (error: any) {
    console.error('[I18n] Get currency list error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get currency list'
    });
  }
});

/**
 * @route   POST /api/v1/i18n/currency/format
 * @desc    Format amount with currency symbol
 * @access  Public
 */
router.post('/currency/format', (req: Request, res: Response) => {
  try {
    const { amount, currency, locale } = req.body;
    
    if (amount === undefined || !currency) {
      return res.status(400).json({
        success: false,
        error: 'amount and currency are required'
      });
    }

    const formatted = multiProviderCurrencyService.formatCurrency(
      parseFloat(amount),
      currency,
      locale || 'en-US'
    );

    res.json({
      success: true,
      data: {
        amount,
        currency,
        formatted
      }
    });
  } catch (error: any) {
    console.error('[I18n] Format currency error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to format currency'
    });
  }
});

// ============================================
// HEALTH & STATUS ENDPOINTS
// ============================================

/**
 * @route   GET /api/v1/i18n/status
 * @desc    Get health status of all providers
 * @access  Public
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const [translationStatus, currencyStatus] = await Promise.all([
      multiProviderTranslationService.getProviderStatus(),
      multiProviderCurrencyService.getProviderStatus()
    ]);

    res.json({
      success: true,
      data: {
        translation: translationStatus,
        currency: currencyStatus,
        timestamp: new Date()
      }
    });
  } catch (error: any) {
    console.error('[I18n] Get status error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get provider status'
    });
  }
});

/**
 * @route   GET /api/v1/i18n/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    service: 'i18n',
    status: 'healthy',
    features: {
      translation: {
        providers: ['TranslateAPI.ai', 'TranslatePlus', 'LibreTranslate'],
        languages: 100,
        caching: true
      },
      currency: {
        providers: ['ExchangeRate.host', 'ExConvert', 'ForexRateAPI', 'UniRateAPI'],
        currencies: 50,
        crypto: true,
        caching: true
      }
    },
    timestamp: new Date()
  });
});

export default router;