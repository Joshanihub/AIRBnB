import { Router } from 'express';
import * as superAdminController from '../controllers/super-admin.controller';
import { requireAuth, requireRole } from '../middleware/rbac.middleware';
// import { Role } from '@prisma/client'; // Temporarily disabled due to generation issues

const router = Router();

// All super admin routes require authentication and super admin role
router.use(requireAuth);
router.use(requireRole(['super_admin' as any]));

// Dashboard and analytics
router.get('/dashboard/stats', superAdminController.getDashboardStats);
router.get('/metrics', superAdminController.getPlatformMetrics);

// Host management
router.get('/hosts/pending', superAdminController.getPendingHosts);
router.post('/hosts/:id/approve', superAdminController.approveHost);
router.post('/hosts/:id/reject', superAdminController.rejectHost);

// Global property and booking management
router.get('/properties', superAdminController.getAllProperties);
router.get('/bookings', superAdminController.getAllBookings);

export default router;
