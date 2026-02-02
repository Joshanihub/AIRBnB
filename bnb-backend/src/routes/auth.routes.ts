import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import * as securityController from '../controllers/security.controller';
import * as biometricController from '../controllers/biometric.controller';
import authMiddleware from '../middleware/auth.middleware';

const router = Router();

// Core Auth
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);
router.get('/me', authMiddleware, authController.getMe);
router.patch('/profile', authMiddleware, authController.updateProfile);

// Development endpoints
router.post('/dev/create-test-user', authController.createTestUser);

// Phone OTP Auth
router.post('/phone/request-otp', authController.requestOtp);
router.post('/phone/verify', authController.verifyOtp);

// Google Auth
router.post('/google/login', authController.googleLogin);

// Biometrics
router.post('/biometric/enroll', authMiddleware, biometricController.enrollBiometrics);
router.post('/biometric/login', biometricController.loginBiometrics);

// Identity Recovery
router.post('/forgot-password', securityController.forgotPassword);
router.post('/reset-password', securityController.resetPassword);

// Account Protection
router.post('/request-deletion', authMiddleware, securityController.requestAccountDeletion);
router.post('/confirm-deletion', securityController.confirmAccountDeletion);

export default router;
