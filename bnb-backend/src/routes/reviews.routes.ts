import { Router } from 'express';
import * as reviewsController from '../controllers/reviews.controller.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';

const router = Router();

// Public review endpoints
router.get("/room/:roomId", reviewsController.getRoomReviews);
router.get("/room/:roomId/stats", reviewsController.getRoomReviewStats);
router.get("/service/:serviceId", reviewsController.getServiceReviews);

// Admin moderation
router.get("/admin", authMiddleware, roleMiddleware('super_admin'), reviewsController.getAllReviewsAdmin);
router.patch("/admin/:reviewId/visibility", authMiddleware, roleMiddleware('super_admin'), reviewsController.setReviewVisibility);
router.delete("/admin/:reviewId", authMiddleware, roleMiddleware('super_admin'), reviewsController.deleteReviewAdmin);

// Authenticated review endpoints
router.get("/my-reviews", authMiddleware, reviewsController.getMyReviews);
router.post("/room/:roomId", authMiddleware, reviewsController.createReview);
router.put("/:reviewId", authMiddleware, reviewsController.updateReview);
router.delete("/:reviewId", authMiddleware, reviewsController.deleteReview);
router.post("/:reviewId/helpful", authMiddleware, reviewsController.markReviewHelpful);

// Host reply endpoints
router.post("/:reviewId/reply", authMiddleware, reviewsController.addHostReply);
router.put("/:reviewId/reply/:replyId", authMiddleware, reviewsController.updateHostReply);

export default router;
