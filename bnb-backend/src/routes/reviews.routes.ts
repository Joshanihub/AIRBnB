import express, { Router } from 'express';
import {
  createReview,
  getRoomReviews,
  getRoomRatingDistribution,
  getUserReviews,
  getReview,
  updateReview,
  deleteReview,
} from '../controllers/reviews.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { validateRequest, createReviewSchema } from '../middleware/validate.js';

const router: Router = express.Router();

/**
 * Public routes
 */

/**
 * GET /api/v1/reviews/rooms/:roomId
 * Get reviews for a room
 */
router.get('/rooms/:roomId', optionalAuth, getRoomReviews);

/**
 * GET /api/v1/reviews/rooms/:roomId/distribution
 * Get rating distribution for a room
 */
router.get('/rooms/:roomId/distribution', optionalAuth, getRoomRatingDistribution);

/**
 * GET /api/v1/reviews/users/:userId
 * Get reviews by a user
 */
router.get('/users/:userId', optionalAuth, getUserReviews);

/**
 * GET /api/v1/reviews/:reviewId
 * Get specific review
 */
router.get('/:reviewId', optionalAuth, getReview);

/**
 * Protected routes (require authentication)
 */

/**
 * POST /api/v1/reviews
 * Create a review
 */
router.post('/', authenticate, validateRequest({ body: createReviewSchema }), createReview);

/**
 * PATCH /api/v1/reviews/:reviewId
 * Update a review
 */
router.patch('/:reviewId', authenticate, validateRequest({ body: createReviewSchema.partial() }), updateReview);

/**
 * DELETE /api/v1/reviews/:reviewId
 * Delete a review
 */
router.delete('/:reviewId', authenticate, deleteReview);

export default router;
