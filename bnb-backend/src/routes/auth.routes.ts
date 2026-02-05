import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import * as authOtpController from '../controllers/auth-otp.controller.js';
import * as authEmailOtpController from '../controllers/auth-email-otp.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = Router();

// Email/Password Authentication
router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.post('/google/login', authController.googleLogin);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);
router.get('/me', authMiddleware, authController.getMe);
router.patch('/profile', authMiddleware, authController.updateProfile);

// Phone OTP Auth
router.post('/phone/request-otp', authOtpController.requestOtp);
router.post('/phone/verify', authOtpController.verifyOtp);

// Email OTP Auth
router.post('/email/request-otp', authEmailOtpController.requestEmailOtp);
router.post('/email/verify', authEmailOtpController.verifyEmailOtp);

export default router;


