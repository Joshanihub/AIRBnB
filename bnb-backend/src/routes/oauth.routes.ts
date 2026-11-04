import { Router } from 'express';
import * as oauthController from '../controllers/oauth.controller.js';
import { generalLimiter } from '../middleware/security.middleware.js';

const router = Router();

/**
 * OAuth Routes
 * Handles third-party authentication (Google, Facebook)
 */

// Google OAuth
router.post('/google', generalLimiter, oauthController.googleAuth);

// OAuth Callback (generic handler)
router.get('/callback', oauthController.oauthCallback);

export default router;
