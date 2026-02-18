import { Router } from 'express';
import * as superAdminController from '../controllers/super-admin.controller.js';
import * as adminAuthController from '../controllers/admin-auth.controller.js';
import { authenticate as requireAuth } from '../middleware/auth.middleware.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';
import gatekeeperMiddleware from '../middleware/gatekeeper.middleware.js';
import rateLimit from 'express-rate-limit';
import logger from '../utils/logger.js';

const router = Router();

// Rate limiting for super admin endpoints
const superAdminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window (more restrictive)
  message: {
    error: 'Too many super admin login attempts. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Super Admin rate limit exceeded', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    res.status(429).json({
      error: 'Too many super admin login attempts. Please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

// --- GATEKEEPER PROTECTED AUTHENTICATION ROUTES (FIRST LAYER) ---

/**
 * @route   POST /api/auth/super-admin/login
 * @desc    Super admin login (SECOND layer - requires gatekeeper auth first)
 * @access  Gatekeeper Protected
 */
router.post('/login', gatekeeperMiddleware, superAdminRateLimit, adminAuthController.adminLogin);

/**
 * @route   POST /api/auth/super-admin/verify-2fa
 * @desc    Verify 2FA code for super admin login
 * @access  Gatekeeper Protected
 */
router.post('/verify-2fa', gatekeeperMiddleware, superAdminRateLimit, adminAuthController.verify2FA);

/**
 * @route   POST /api/auth/super-admin/logout
 * @desc    Super admin logout
 * @access  Gatekeeper Protected + Super Admin
 */
router.post('/logout', gatekeeperMiddleware, adminAuthController.adminLogout);

/**
 * @route   GET /api/auth/super-admin/verify-token
 * @desc    Verify super admin token
 * @access  Gatekeeper Protected
 */
router.get('/verify-token', gatekeeperMiddleware, adminAuthController.verifyAdminToken);

// --- SUPER ADMIN DASHBOARD ROUTES (REQUIRE FULL AUTH) ---

// All super admin dashboard routes require authentication and super admin role
router.use(requireAuth, requireSuperAdmin);

// --- PLATFORM OVERVIEW ---
router.get('/overview', superAdminController.getOverview);

// --- HOST MANAGEMENT ---
router.get('/hosts', superAdminController.getHosts);
router.post('/hosts/:id/approve', superAdminController.approveHost);
router.post('/hosts/:id/suspend', superAdminController.suspendHost);

// --- USER MANAGEMENT ---
router.get('/users', superAdminController.getUsers);
router.post('/users', superAdminController.createUser);
router.get('/users/:id', superAdminController.getUserById);
router.put('/users/:id/password', superAdminController.resetUserPassword);
router.delete('/users/:id', superAdminController.deleteUser);
router.post('/users/:id/suspend', superAdminController.suspendUser);
router.get('/users/:id/sessions', superAdminController.getUserSessions);
router.delete('/users/:id/sessions/:sessionId', superAdminController.revokeUserSession);

// --- PROPERTY MANAGEMENT ---
router.get('/properties', superAdminController.getProperties);
router.post('/properties/:id/feature', superAdminController.featureProperty);
router.post('/properties/:id/approve', superAdminController.approveProperty);
router.post('/properties/:id/suspend', superAdminController.suspendProperty);

// --- BOOKING MANAGEMENT ---
router.get('/bookings', superAdminController.getBookings);
router.post('/bookings/:id/approve', superAdminController.approveBooking);
router.post('/bookings/:id/refund', superAdminController.refundBooking);

// --- HIGH-VALUE TRANSACTIONS ---
router.get('/transactions/high-value', superAdminController.getHighValueTransactions);
router.post('/transactions/:id/verify', superAdminController.verifyTransaction);

// --- SECURITY CONFIRMATIONS ---
router.post('/security/confirm-user-verification', superAdminController.confirmUserVerification);
router.post('/security/confirm-payment-method', superAdminController.confirmPaymentMethod);
router.post('/security/confirm-data-export', superAdminController.confirmDataExport);

// --- PAYMENTS & FINANCE ---
router.get('/payments', superAdminController.getPayments);

// --- AUDIT LOGS ---
router.get('/audit-logs', superAdminController.getAuditLogs);

// --- PROMOTIONS ---
router.get('/promotions', superAdminController.getPromotions);
router.post('/promotions', superAdminController.createPromotion);
router.post('/promotions/:id/assign', superAdminController.assignPromotion);

// --- MEDIA MODERATION ---
router.get('/media/moderation', superAdminController.getMediaForModeration);
router.post('/media/:id/approve', superAdminController.approveMedia);
router.post('/media/:id/reject', superAdminController.rejectMedia);

// --- SYSTEM UTILITIES ---
router.post('/seed-user', superAdminController.seedUser);

export default router;
