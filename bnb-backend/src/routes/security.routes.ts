import { Router } from 'express';
import * as securityController from '../controllers/security.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// All security routes require authentication
router.use(authMiddleware);

// Get security activity logs
router.get('/activity-logs', securityController.getSecurityActivity);

// Two-factor authentication
router.post('/2fa/enable', securityController.enableTwoFactor);
router.post('/2fa/verify', securityController.verifyTwoFactor);
router.post('/2fa/disable', securityController.disableTwoFactor);

// Password management
router.post('/forgot-password', securityController.forgotPassword);
router.post('/reset-password', securityController.resetPassword);

// Account management
router.post('/account/deletion/request', securityController.requestAccountDeletion);
router.post('/account/deletion/confirm', securityController.confirmAccountDeletion);

// Security settings
router.get('/settings', securityController.getSecuritySettings);
router.patch('/settings', securityController.updateSecuritySettings);

export default router;
