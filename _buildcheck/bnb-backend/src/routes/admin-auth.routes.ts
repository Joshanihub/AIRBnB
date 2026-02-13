/**
 * Admin Authentication Routes
 * Secure endpoints for admin login with IP allowlist and 2FA
 */

import { Router } from 'express';
import { 
  adminLogin, 
  verify2FA, 
  setup2FA, 
  enable2FA, 
  adminLogout,
  checkIPAllowlist,
  verifyAdminToken 
} from '../controllers/admin-auth.controller.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';
import rateLimit from 'express-rate-limit';
import logger from '../utils/logger.js';

const router = Router();

// Rate limiting for admin endpoints
const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  message: {
    error: 'Too many admin login attempts. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Admin rate limit exceeded', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    res.status(429).json({
      error: 'Too many admin login attempts. Please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

/**
 * @route   GET /api/v1/admin/check-ip
 * @desc    Check if current IP is in admin allowlist
 * @access  Public
 */
router.get('/check-ip', checkIPAllowlist);

/**
 * @route   GET /api/v1/admin/verify-token
 * @desc    Verify admin token (for frontend authentication check)
 * @access  Public (with valid token)
 */
router.get('/verify-token', verifyAdminToken);

/**
 * @route   POST /api/v1/admin/login
 * @desc    Admin login with IP allowlist and 2FA
 * @access  Public (with IP restrictions)
 */
router.post('/login', adminRateLimit, adminLogin);

/**
 * @route   POST /api/v1/admin/verify-2fa
 * @desc    Verify 2FA code for admin login
 * @access  Public (with valid temp token)
 */
router.post('/verify-2fa', adminRateLimit, verify2FA);

/**
 * @route   POST /api/v1/admin/setup-2fa
 * @desc    Setup 2FA for admin account
 * @access  Super Admin
 */
router.post('/setup-2fa', requireSuperAdmin, setup2FA);

/**
 * @route   POST /api/v1/admin/enable-2fa
 * @desc    Enable 2FA after verification
 * @access  Super Admin
 */
router.post('/enable-2fa', requireSuperAdmin, enable2FA);

/**
 * @route   POST /api/v1/admin/logout
 * @desc    Admin logout
 * @access  Super Admin
 */
router.post('/logout', requireSuperAdmin, adminLogout);

export default router;
