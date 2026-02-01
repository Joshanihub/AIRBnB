import { Router } from 'express';
// import * as chatController from '../controllers/chat.controller';
// import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// router.use(authMiddleware);

// Test route without controller
router.get("/conversations", (req, res) => {
  res.json({ message: "Chat conversations endpoint working!" });
});

// router.get("/conversations", chatController.getConversations);
// router.get("/:otherUserId", chatController.getMessages);
// router.post("/send", chatController.sendMessage);

export default router;
