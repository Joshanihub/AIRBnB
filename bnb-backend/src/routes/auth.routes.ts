import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authOtpController from '../controllers/auth-otp.controller.js';
import * as authEmailOtpController from '../controllers/auth-email-otp.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Email/Password Authentication
router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.post('/google/login', authController.googleLogin);
router.post('/refresh-token', authController.refreshToken);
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

export default router;
