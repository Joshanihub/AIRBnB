import { Router } from 'express';
import * as marketingController from '../controllers/marketing.controller';
import authMiddleware from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

router.get("/offers", authMiddleware, marketingController.getPersonalizedOffers);
router.get("/trends", authMiddleware, roleMiddleware("super_admin"), marketingController.getMarketTrends);

export default router;
