import { Router } from 'express';
import * as notificationsController from '../controllers/notifications.controller.js';
import { authenticate as auth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(auth);

router.get("/", notificationsController.getMyNotifications);
router.patch("/:id/read", notificationsController.markAsRead);
router.post("/mark-all-read", notificationsController.markAllAsRead);
router.delete("/:id", notificationsController.deleteNotification);
router.post("/clear-old", notificationsController.clearOldNotifications);

export default router;
