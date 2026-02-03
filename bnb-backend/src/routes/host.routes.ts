import { Router } from 'express';
import * as hostController from '../controllers/host.controller';
import { requireAuth, requireRole, requireOwnership } from '../middleware/rbac.middleware';
import { Role } from '@prisma/client';

const router = Router();

// All host routes require authentication
router.use(requireAuth);

// Host-only routes
router.post('/properties', requireRole([Role.host]), hostController.createProperty);
router.get('/properties', requireRole([Role.host, Role.super_admin]), hostController.getMyProperties);
router.put('/properties/:id', requireRole([Role.host, Role.super_admin]), requireOwnership('property'), hostController.updateProperty);
router.delete('/properties/:id', requireRole([Role.host, Role.super_admin]), requireOwnership('property'), hostController.deleteProperty);
router.get('/properties/:id/bookings', requireRole([Role.host, Role.super_admin]), requireOwnership('property'), hostController.getPropertyBookings);
router.post('/properties/:id/publish', requireRole([Role.host]), requireOwnership('property'), hostController.publishProperty);

export default router;
