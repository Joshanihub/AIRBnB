import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

// Test route
router.get("/test", (req, res) => {
  res.json({ message: "Admin routes are working!", timestamp: new Date() });
});

// Admin only routes
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

router.get("/clients", adminController.getClients);
router.post("/clients", adminController.createClient);
router.post("/verify-access", adminController.verifyAdminAccess);
router.get("/stats", adminController.getDashboardStats);
router.post("/reset-demo", adminController.resetDemoData);

export default router;
