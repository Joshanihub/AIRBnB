import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import auth from '../middleware/auth.middleware';
import role from '../middleware/role.middleware';

const router = Router();

// Admin only routes
router.use(auth, role("admin"));

router.get("/clients", adminController.getClients);
router.post("/clients", adminController.createClient);
router.post("/verify-access", adminController.verifyAdminAccess);
router.get("/stats", adminController.getDashboardStats);
router.post("/reset-demo", adminController.resetDemoData);

export default router;
