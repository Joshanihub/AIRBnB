import { Router } from 'express';
import * as hostController from '../controllers/host.controller.js';
import { authenticate as requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { requireOwnership, requireFeature, requireHostApproval } from '../middleware/rbac.middleware.js';
import { blockSuperAdminFromUserEndpoints } from '../middleware/super-admin.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// All host routes require authentication and host role
router.use(requireAuth);

// Hotfix: Allow admins to act as hosts when environment variable is set
console.log('🔧 ALLOW_ADMIN_HOST_ACTIONS:', process.env.ALLOW_ADMIN_HOST_ACTIONS);
if (process.env.ALLOW_ADMIN_HOST_ACTIONS === 'true') {
  console.log('✅ Admin host actions ENABLED');
  // Admins can access host endpoints when explicitly allowed
  router.use((req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'unauthenticated' });
    }
    
    // Allow HOST, ADMIN, SUPER_ADMIN, GATEKEEPER roles
    const allowedRoles: Role[] = [Role.HOST, Role.ADMIN, Role.SUPER_ADMIN, Role.GATEKEEPER];
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }
    
    return res.status(403).json({ 
      success: false, 
      error: 'forbidden',
      message: `Host access required. Allowed roles: ${allowedRoles.join(', ')}`
    });
  });
} else {
  // Original behavior: block super admins and require host role only
  router.use(blockSuperAdminFromUserEndpoints);
  router.use(requireRole([Role.HOST]));
}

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

// Co-host Management
router.get('/cohosts', hostController.getCohosts);
router.post('/cohosts', hostController.inviteCohost);
router.delete('/cohosts/:id', hostController.removeCohost);

export default router;
