import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authOtpController from '../controllers/auth-otp.controller.js';
import * as authEmailOtpController from '../controllers/auth-email-otp.controller.js';
import * as authPasswordController from '../controllers/auth-password.controller.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.middleware.js';
import { otpRateLimiter } from '../middleware/security.middleware.js';
import {
  validateRequest,
  otpRequestSchema,
  otpVerifySchema,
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

// Phone OTP Auth
router.post('/phone/request-otp', otpRateLimiter, validateRequest({ body: otpRequestSchema }), authOtpController.requestOtp);
router.post('/phone/verify', otpRateLimiter, validateRequest({ body: otpVerifySchema }), authOtpController.verifyOtp);

// Email OTP Auth
router.post('/email/request-otp', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authEmailOtpController.requestEmailOtp);
router.post('/email/verify', otpRateLimiter, validateRequest({ body: otpVerifySchema }), authEmailOtpController.verifyEmailOtp);

// Password Reset
router.post('/forgot-password', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authController.forgotPassword);
router.post('/reset-password', validateRequest({ body: resetPasswordSchema }), authController.resetPassword);

// OTP aliases (used by verification page)
router.post('/send-otp', authenticate, authEmailOtpController.requestEmailOtp);
router.post('/verify-otp', authenticate, authEmailOtpController.verifyEmailOtp);
router.post('/send-phone-otp', authenticate, authOtpController.requestOtp);
router.post('/verify-phone-otp', authenticate, authOtpController.verifyOtp);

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
