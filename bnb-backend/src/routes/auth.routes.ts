import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authPasswordController from '../controllers/auth-password.controller.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.middleware.js';
import { otpRateLimiter } from '../middleware/security.middleware.js';
import {
  validateRequest,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../middleware/validate.js';

const router = Router();

// JWT Auth endpoints (Prisma + Neon)
router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.post('/refresh-token', authController.refreshSession);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);
router.patch('/profile', authenticate, validateRequest({ body: updateProfileSchema }), authController.updateProfile);

// OTP endpoints retained for existing web callers; the feature is not available.
router.post('/phone/request-otp', otpRateLimiter, authController.otpUnavailable);
router.post('/phone/verify', otpRateLimiter, authController.otpUnavailable);
router.post('/email/request-otp', otpRateLimiter, authController.otpUnavailable);
router.post('/email/verify', otpRateLimiter, authController.otpUnavailable);
router.post('/send-otp', authenticate, otpRateLimiter, authController.otpUnavailable);
router.post('/verify-otp', authenticate, otpRateLimiter, authController.otpUnavailable);
router.post('/send-phone-otp', authenticate, otpRateLimiter, authController.otpUnavailable);
router.post('/verify-phone-otp', authenticate, otpRateLimiter, authController.otpUnavailable);

// Password Reset
router.post('/forgot-password', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authController.forgotPassword);
router.post('/reset-password', validateRequest({ body: resetPasswordSchema }), authController.resetPassword);

// Identity Verification
router.post('/verify-identity', authenticate, authController.submitIdentityVerification);

// Change Password (for authenticated users)
router.post('/change-password', authenticate, validateRequest({ body: changePasswordSchema }), authPasswordController.handleChangePassword);

// Admin force password reset
router.post(
  '/admin/users/:userId/force-password-reset',
  authenticate,
  requireSuperAdmin,
  authPasswordController.handleAdminForcePasswordReset
);

export default router;
