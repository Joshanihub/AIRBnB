import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import * as securityController from '../controllers/security.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Core Auth
router.post('/signup', authController.signup);
router.post('/login', authController.login);

// Identity Recovery
router.post('/forgot-password', securityController.forgotPassword);
router.post('/reset-password', securityController.resetPassword);

// Account Protection
router.post('/request-deletion', authMiddleware, securityController.requestAccountDeletion);
router.post('/confirm-deletion', securityController.confirmAccountDeletion);

export default router;
