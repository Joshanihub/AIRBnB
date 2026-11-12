/**
 * Mobile Authentication Routes  
 * These routes DO NOT require CSRF protection and return refresh tokens in JSON
 */
import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';

const router = Router();

// Mobile-specific endpoints (no CSRF, tokens in JSON)
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshSession);
router.post('/logout', authController.logout);

export default router;
