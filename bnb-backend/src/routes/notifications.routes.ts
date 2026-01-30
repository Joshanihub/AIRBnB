import { Router } from 'express';
import * as notificationsController from '../controllers/notifications.controller';
import auth from '../middleware/auth.middleware';

const router = Router();

router.use(auth);

router.get("/", notificationsController.getMyNotifications);
router.patch("/:id/read", notificationsController.markAsRead);
router.post("/mark-all-read", notificationsController.markAllAsRead);

export default router;
