import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authOtpController from '../controllers/auth-otp.controller.js';
import * as authEmailOtpController from '../controllers/auth-email-otp.controller.js';
import * as authPasswordController from '../controllers/auth-password.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Supabase Auth is now the primary session provider. These legacy JWT endpoints
// remain as explicit tombstones so old clients fail loudly instead of creating
// parallel sessions.
router.post('/login', authController.deprecatedJwtAuth);
router.post('/signup', authController.deprecatedJwtAuth);
router.post('/google/login', authController.deprecatedJwtAuth);
router.post('/refresh-token', authController.deprecatedJwtAuth);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);
router.patch('/profile', authenticate, authController.updateProfile);

// Phone OTP Auth
router.post('/phone/request-otp', authOtpController.requestOtp);
router.post('/phone/verify', authOtpController.verifyOtp);

// Email OTP Auth
router.post('/email/request-otp', authEmailOtpController.requestEmailOtp);
router.post('/email/verify', authEmailOtpController.verifyEmailOtp);

// Password Reset
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// OTP aliases (used by verification page)
router.post('/send-otp', authenticate, authEmailOtpController.requestEmailOtp);
router.post('/verify-otp', authenticate, authEmailOtpController.verifyEmailOtp);
router.post('/send-phone-otp', authenticate, authOtpController.requestOtp);
router.post('/verify-phone-otp', authenticate, authOtpController.verifyOtp);

// Identity Verification
router.post('/verify-identity', authenticate, authController.submitIdentityVerification);

// Change Password (for authenticated users)
router.post('/change-password', authenticate, authPasswordController.handleChangePassword);

// Admin force password reset
router.post(
  '/admin/users/:userId/force-password-reset',
  authenticate,
  authPasswordController.handleAdminForcePasswordReset
);

export default router;
