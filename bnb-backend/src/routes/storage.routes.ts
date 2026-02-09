import { Router } from 'express';
import * as storageController from '../controllers/storage.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';

const router = Router();

// Public endpoint to check storage status
router.get("/status", storageController.getStorageStatus);

// Protected endpoints for testing and management
router.use(auth);
router.use(roleMiddleware('super_admin')); // Only super admins can test storage

router.post("/test", storageController.testStorage);

export default router;
