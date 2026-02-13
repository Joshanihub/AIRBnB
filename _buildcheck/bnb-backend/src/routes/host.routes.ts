import { Router } from 'express';
import * as hostController from '../controllers/host.controller.js';
import { authenticate as requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { requireOwnership, requireFeature, requireHostApproval } from '../middleware/rbac.middleware.js';
import { blockSuperAdminFromUserEndpoints } from '../middleware/super-admin.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// All host routes require authentication and host role - CRITICAL: Super Admins blocked
router.use(requireAuth);
router.use(blockSuperAdminFromUserEndpoints);
router.use(requireRole([Role.HOST]));

// Dashboard
router.get('/dashboard-stats', hostController.getDashboardStats);

// Properties
// This route now checks the host's subscription for MAX_LISTINGS before allowing creation
router.post(
  '/properties',
  requireHostApproval,
  requireFeature('MAX_LISTINGS', true), // The 'true' flag enforces a usage check
  hostController.createProperty
);
router.get('/properties', hostController.getMyProperties);
router.put('/properties/:id', requireOwnership('property'), hostController.updateProperty);
router.delete('/properties/:id', requireOwnership('property'), hostController.deleteProperty);
router.get('/properties/:id/bookings', requireOwnership('property'), hostController.getPropertyBookings);
router.post('/properties/:id/publish', requireOwnership('property'), hostController.publishProperty);
router.post('/properties/:id/unpublish', requireOwnership('property'), hostController.unpublishProperty);

// Availability Management
router.get('/properties/:id/availability', requireOwnership('property'), hostController.getAvailability);
router.post('/properties/:id/block-dates', requireOwnership('property'), hostController.blockDates);
router.delete('/blocked-dates/:blockedDateId', hostController.unblockDate);

// Expense Management
router.get('/expenses', hostController.getExpenses);
router.post('/expenses', hostController.createExpense);
router.delete('/expenses/:id', hostController.deleteExpense);
router.get('/expense-categories', hostController.getExpenseCategories);

// Payments Management
router.get('/payments', hostController.getPayments);

// Clients Management
router.get('/clients', hostController.getClients);
router.post('/clients', hostController.createClient);

// Reports Data
router.get('/reports-data', hostController.getReportsData);

export default router;
