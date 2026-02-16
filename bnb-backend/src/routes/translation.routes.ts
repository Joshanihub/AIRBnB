import { Router } from 'express';
import { translationController } from '../controllers/translation.controller';
import { authenticate } from '../middleware/auth.middleware';
import rateLimit from 'express-rate-limit';

// Rate limiting for translation endpoints
const translationRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many translation requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();

// Apply rate limiting to all translation routes
router.use(translationRateLimit);

// Translation endpoints
router.post('/translate', translationController.translate);
router.post('/translate/batch', translationController.translateBatch);
router.post('/detect-language', translationController.detectLanguage);
router.get('/languages', translationController.getSupportedLanguages);
router.get('/stats', translationController.getTranslationStats);

// Protected endpoints (require authentication)
router.use('/protected', authenticate);
router.post('/protected/translate', translationController.translate);
router.post('/protected/translate/batch', translationController.translateBatch);
router.post('/protected/detect-language', translationController.detectLanguage);

export default router;
