import { Router } from 'express';
import * as shareController from '../controllers/share.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// Public share endpoints (no auth required)
router.get("/room/:roomId", shareController.getRoomShareData);
router.post("/track/:type/:id", shareController.trackShareClick);

// Authenticated share endpoints
router.post("/room/:roomId/generate", authMiddleware, shareController.generateShareLink);
router.get("/my-shares", authMiddleware, shareController.getMyShares);
router.post("/referral/claim", authMiddleware, shareController.claimReferral);

export default router;
