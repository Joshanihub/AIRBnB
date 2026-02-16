import { Router } from 'express';
import { currencyController } from '../controllers/currency.controller';
import { authenticate } from '../middleware/auth.middleware';
import rateLimit from 'express-rate-limit';

// Rate limiting for currency endpoints
const currencyRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  message: {
    success: false,
    error: 'Too many currency requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

// Apply rate limiting to all currency routes
router.use(currencyRateLimit);

// Currency conversion endpoints
router.post('/convert', currencyController.convertCurrency);
router.post('/convert/batch', currencyController.convertBatch);
router.get('/exchange-rate', currencyController.getExchangeRate);
router.post('/format', currencyController.formatCurrency);
router.get('/currencies', currencyController.getSupportedCurrencies);
router.get('/stats', currencyController.getCurrencyStats);
router.get('/historical', currencyController.getHistoricalRates);

// Admin endpoints (require authentication)
router.use('/admin', authenticate);
router.post('/admin/refresh-rates', currencyController.refreshRates);

export default router;
