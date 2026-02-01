import { Router } from 'express';
import * as subController from '../controllers/subscription.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get("/me", authMiddleware, subController.getMySubscription);
router.get("/plans", subController.getPlans);
router.post("/subscribe", authMiddleware, subController.subscribe);

export default router;
