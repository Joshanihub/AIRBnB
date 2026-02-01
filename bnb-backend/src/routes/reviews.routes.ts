import { Router } from 'express';
import * as reviewsController from '../controllers/reviews.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Public review endpoints
router.get("/room/:roomId", reviewsController.getRoomReviews);
router.get("/room/:roomId/stats", reviewsController.getRoomReviewStats);

// Authenticated review endpoints - commented out for now
// router.post("/room/:roomId", authMiddleware, reviewsController.createReview);
// router.put("/:reviewId", authMiddleware, reviewsController.updateReview);
// router.delete("/:reviewId", authMiddleware, reviewsController.deleteReview);
// router.post("/:reviewId/helpful", authMiddleware, reviewsController.markReviewHelpful);

// Host reply endpoints - commented out for now
// router.post("/:reviewId/reply", authMiddleware, reviewsController.addHostReply);
// router.put("/:reviewId/reply/:replyId", authMiddleware, reviewsController.updateHostReply);

export default router;
