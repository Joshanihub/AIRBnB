import { Router } from 'express';
import { enhancedI18nController } from '../controllers/enhanced-i18n.controller';
import { authenticate } from '../middleware/auth.middleware';
import { rateLimit } from 'express-rate-limit';

const router = Router();

// Rate limiting configuration
const translationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many translation requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const currencyRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: {
    success: false,
    error: 'Too many currency conversion requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Translation routes
router.post('/translate', 
  translationRateLimit,
  authenticate,
  enhancedI18nController.translate.bind(enhancedI18nController)
);

router.post('/translate/batch',
  translationRateLimit,
  authenticate,
  enhancedI18nController.translateBatch.bind(enhancedI18nController)
);

router.post('/translate/listing/:id',
  translationRateLimit,
  authenticate,
  enhancedI18nController.translateListing.bind(enhancedI18nController)
);

router.post('/detect-language',
  translationRateLimit,
  authenticate,
  enhancedI18nController.detectLanguage.bind(enhancedI18nController)
);

// Currency conversion routes
router.post('/currency/convert',
  currencyRateLimit,
  authenticate,
  enhancedI18nController.convertCurrency.bind(enhancedI18nController)
);

router.post('/currency/convert/batch',
  currencyRateLimit,
  authenticate,
  enhancedI18nController.convertCurrencyBatch.bind(enhancedI18nController)
);

router.post('/currency/format-price',
  currencyRateLimit,
  authenticate,
  enhancedI18nController.formatPrice.bind(enhancedI18nController)
);

// User preferences routes
router.get('/user/currency-preferences',
  authenticate,
  enhancedI18nController.getUserCurrencyPreferences.bind(enhancedI18nController)
);

router.put('/user/currency-preferences',
  authenticate,
  enhancedI18nController.updateUserCurrencyPreferences.bind(enhancedI18nController)
);

// Protected content routes
router.post('/protected/check',
  authenticate,
  enhancedI18nController.checkProtectedContent.bind(enhancedI18nController)
);

router.post('/protected/filter',
  authenticate,
  enhancedI18nController.filterContent.bind(enhancedI18nController)
);

// Reference data routes (no authentication required for basic data)
router.get('/languages',
  enhancedI18nController.getSupportedLanguages.bind(enhancedI18nController)
);

router.get('/currencies',
  enhancedI18nController.getSupportedCurrencies.bind(enhancedI18nController)
);

// Statistics routes
router.get('/stats',
  authenticate,
  enhancedI18nController.getStats.bind(enhancedI18nController)
);

export default router;
