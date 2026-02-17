import { Router } from 'express';
import * as chatController from '../controllers/chat.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get("/conversations", chatController.getConversations);
router.get("/search-users", chatController.searchUsers);
router.get("/recommendations/properties", chatController.getPropertyRecommendations);
router.get("/:otherUserId", chatController.getMessages);
router.post("/send", chatController.sendMessage);

export default router;
