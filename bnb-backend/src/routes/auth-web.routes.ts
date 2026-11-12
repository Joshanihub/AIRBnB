/**
 * Web Authentication Routes
 * These routes REQUIRE CSRF protection and use HttpOnly cookies for refresh tokens
 */
import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Web-specific endpoints (CSRF protected)
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshSession);
router.post('/logout', authController.logout);

export default router;
