import { Router } from 'express';
import * as superAdminController from '../controllers/super-admin.controller.js';
import { requireAuth } from '../middleware/rbac.middleware.js';
import { requireSuperAdmin, logAdminAction } from '../middleware/super-admin.middleware.js';

const router = Router();

// All super admin routes require authentication and super admin role
router.use(requireAuth, requireSuperAdmin);

// --- PLATFORM OVERVIEW ---
router.get('/overview', logAdminAction('VIEW_OVERVIEW', 'PLATFORM'), superAdminController.getPlatformOverview);

// --- HOST MANAGEMENT ---
router.get('/hosts', logAdminAction('VIEW_HOSTS', 'HOST'), superAdminController.getAllHosts);
router.get('/hosts/pending', logAdminAction('VIEW_PENDING_HOSTS', 'HOST'), superAdminController.getPendingHosts);
router.post('/hosts/:id/approve', logAdminAction('APPROVE_HOST', 'HOST'), superAdminController.approveHost);
router.post('/hosts/:id/reject', logAdminAction('REJECT_HOST', 'HOST'), superAdminController.rejectHost);
router.post('/hosts/:id/suspend', logAdminAction('SUSPEND_HOST', 'HOST'), superAdminController.suspendHost);
router.post('/hosts/:id/reinstate', logAdminAction('REINSTATE_HOST', 'HOST'), superAdminController.reinstateHost);

// --- USER MANAGEMENT ---
router.get('/users', logAdminAction('VIEW_USERS', 'USER'), superAdminController.getAllUsers);
router.get('/users/:id', logAdminAction('VIEW_USER', 'USER'), superAdminController.getUserById);
router.put('/users/:id', logAdminAction('UPDATE_USER', 'USER'), superAdminController.updateUser);
router.post('/users/:id/suspend', logAdminAction('SUSPEND_USER', 'USER'), superAdminController.suspendUser);

// --- PROPERTY MANAGEMENT ---
router.get('/properties', logAdminAction('VIEW_PROPERTIES', 'PROPERTY'), superAdminController.getAllProperties);
router.post('/properties/:id/unpublish', logAdminAction('UNPUBLISH_PROPERTY', 'PROPERTY'), superAdminController.unpublishProperty);
router.delete('/properties/:id', logAdminAction('DELETE_PROPERTY', 'PROPERTY'), superAdminController.deleteProperty);

// --- BOOKING MANAGEMENT ---
router.get('/bookings', logAdminAction('VIEW_BOOKINGS', 'BOOKING'), superAdminController.getAllBookings);

// --- PAYMENTS & FINANCE ---
router.get('/payments', logAdminAction('VIEW_PAYMENTS', 'PAYMENT'), superAdminController.getAllPayments);
router.get('/payments/stats', logAdminAction('VIEW_PAYMENT_STATS', 'PAYMENT'), superAdminController.getPaymentStats);

// --- SUBSCRIPTION MANAGEMENT ---
router.get('/subscriptions', logAdminAction('VIEW_SUBSCRIPTIONS', 'SUBSCRIPTION'), superAdminController.getSubscriptions);
router.get('/plans', logAdminAction('VIEW_PLANS', 'PLAN'), superAdminController.getPlans);
router.get('/plans/:id', logAdminAction('VIEW_PLAN', 'PLAN'), superAdminController.getPlanById);
router.post('/plans', logAdminAction('CREATE_PLAN', 'PLAN'), superAdminController.createPlan);
router.put('/plans/:id', logAdminAction('UPDATE_PLAN', 'PLAN'), superAdminController.updatePlan);

// --- AUDIT LOGS ---
router.get('/audit-logs', logAdminAction('VIEW_AUDIT_LOGS', 'AUDIT'), superAdminController.getAuditLogs);

// --- SYSTEM HEALTH & ANALYTICS ---
router.get('/health', logAdminAction('VIEW_SYSTEM_HEALTH', 'SYSTEM'), superAdminController.getSystemHealth);
router.get('/analytics', logAdminAction('VIEW_ANALYTICS', 'SYSTEM'), superAdminController.getPlatformAnalytics);

export default router;
