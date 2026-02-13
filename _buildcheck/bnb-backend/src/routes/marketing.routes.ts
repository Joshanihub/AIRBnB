import { Router } from 'express';
import * as marketingController from '../controllers/marketing.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';

const router = Router();

router.get("/offers", authMiddleware, marketingController.getPersonalizedOffers);
router.get("/trends", authMiddleware, roleMiddleware("super_admin"), marketingController.getMarketTrends);

export default router;
