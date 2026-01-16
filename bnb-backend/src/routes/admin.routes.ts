import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authMiddleware, roleMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Secure all admin routes
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// Client Management
router.get('/clients', adminController.getClients);
router.get('/clients/:id', adminController.getClientDetail);
router.post('/clients', adminController.createClient);

export default router;
