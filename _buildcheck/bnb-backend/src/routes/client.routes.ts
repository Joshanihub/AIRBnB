import { Router } from 'express';
import * as clientController from '../controllers/client.controller.js';
import { authenticate as requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { requireOwnership } from '../middleware/rbac.middleware.js';
import { blockSuperAdminFromUserEndpoints } from '../middleware/super-admin.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// All client routes require authentication - CRITICAL: Super Admins blocked
router.use(requireAuth);
router.use(blockSuperAdminFromUserEndpoints);

// Client-only routes
router.get('/properties/search', requireRole([Role.CLIENT]), clientController.searchProperties);
router.get('/properties/:id', requireRole([Role.CLIENT]), clientController.getPropertyDetails);
router.post('/bookings', requireRole([Role.CLIENT]), clientController.createBooking);
router.get('/bookings', requireRole([Role.CLIENT]), clientController.getMyBookings);
router.post('/bookings/:id/cancel', requireRole([Role.CLIENT]), requireOwnership('booking'), clientController.cancelBooking);
router.post('/reviews', requireRole([Role.CLIENT]), clientController.createReview);

export default router;
