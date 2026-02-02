import { Router } from 'express';
import { getAddOns, purchaseAddOn, addTeamMember } from '../controllers/addon.controller';
import authMiddleware from '../middleware/auth.middleware';

const router = Router();

router.get("/", authMiddleware, getAddOns);
router.post("/purchase", authMiddleware, purchaseAddOn);
router.post("/team/add", authMiddleware, addTeamMember);

export default router;
