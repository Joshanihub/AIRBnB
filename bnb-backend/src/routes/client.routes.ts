import { Router } from 'express';
import * as clientController from '../controllers/client.controller';
import { requireAuth, requireRole, requireOwnership } from '../middleware/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

// All client routes require authentication
router.use(requireAuth);

// Client-only routes
router.get('/properties/search', requireRole([Role.client]), clientController.searchProperties);
router.get('/properties/:id', requireRole([Role.client]), clientController.getPropertyDetails);
router.post('/bookings', requireRole([Role.client]), clientController.createBooking);
router.get('/bookings', requireRole([Role.client]), clientController.getMyBookings);
router.post('/bookings/:id/cancel', requireRole([Role.client]), requireOwnership('booking'), clientController.cancelBooking);
router.post('/reviews', requireRole([Role.client]), clientController.createReview);

export default router;
