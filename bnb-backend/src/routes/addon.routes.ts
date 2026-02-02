import { Router } from 'express';
import * as addonController from '../controllers/addon.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get("/", authMiddleware, addonController.getAddOns);
router.post("/purchase", authMiddleware, addonController.purchaseAddOn);
router.post("/team/add", authMiddleware, addonController.addTeamMember);

export default router;
