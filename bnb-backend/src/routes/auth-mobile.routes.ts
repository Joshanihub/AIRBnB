/**
 * Mobile Authentication Routes  
 * These routes DO NOT require CSRF protection and return refresh tokens in JSON
 */
import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { otpRateLimiter } from '../middleware/security.middleware.js';
import { validateRequest, forgotPasswordSchema, resetPasswordSchema } from '../middleware/validate.js';

const router = Router();

// Mobile-specific endpoints (no CSRF, tokens in JSON)
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshSession);
router.post('/logout', authController.logout);

// Password reset (public endpoints, no CSRF needed for mobile)
router.post('/forgot-password', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authController.forgotPassword);
router.post('/reset-password', validateRequest({ body: resetPasswordSchema }), authController.resetPassword);

// OTP APIs remain explicit compatibility responses while OTP auth is unavailable.
router.post('/phone/request-otp', otpRateLimiter, authController.otpUnavailable);
router.post('/phone/verify', otpRateLimiter, authController.otpUnavailable);
router.post('/email/request-otp', otpRateLimiter, authController.otpUnavailable);
router.post('/email/verify', otpRateLimiter, authController.otpUnavailable);

export default router;
