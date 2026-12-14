import { Router } from 'express';
import * as oauthController from '../controllers/oauth.controller.js';
import { generalLimiter } from '../middleware/security.middleware.js';
import { validateCsrfToken } from '../middleware/csrf.middleware.js';

const router = Router();

/**
 * OAuth Routes
 * Handles third-party authentication (Google, Facebook)
 */

// Google OAuth
router.post('/google', generalLimiter, validateCsrfToken, oauthController.googleAuth);
router.post('/mobile/google', generalLimiter, oauthController.googleAuth);

// OAuth Callback (generic handler)
router.get('/callback', oauthController.oauthCallback);

export default router;
