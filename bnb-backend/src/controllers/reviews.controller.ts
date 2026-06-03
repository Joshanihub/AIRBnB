import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import reviewsService from '../services/reviews.service.js';
import logger from '../utils/logger.js';

/**
 * POST /api/v1/reviews
 * Create a review
 */
export async function createReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { booking_id, room_id, rating, comment } = req.body;

    // Validate required fields
    if (!booking_id || !room_id || rating === undefined) {
      res.status(400).json({ error: 'booking_id, room_id, and rating are required' });
      return;
    }

    const review = await reviewsService.createReview(req.user.id, {
      booking_id,
      room_id,
      rating,
      comment,
    });

    if (!review) {
      res.status(500).json({ error: 'Failed to create review' });
      return;
    }

    logger.info(`Review created by user ${req.user.id}`);
    res.status(201).json(review);
  } catch (error: any) {
    logger.error(`Error in createReview: ${error.message}`);
    res.status(400).json({ error: error.message || 'Failed to create review' });
  }
}

/**
 * GET /api/v1/reviews/rooms/:roomId
 * Get reviews for a room
 */
export async function getRoomReviews(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { roomId } = req.params;
    const { limit = '20', offset = '0' } = req.query;

    if (!roomId || isNaN(parseInt(roomId))) {
      res.status(400).json({ error: 'Invalid room ID' });
      return;
    }

    const reviews = await reviewsService.getRoomReviews(
      parseInt(roomId),
      Math.min(parseInt(limit as string) || 20, 100),
      parseInt(offset as string) || 0
    );

    res.status(200).json(reviews);
  } catch (error) {
    logger.error(`Error in getRoomReviews: ${error}`);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
}

/**
 * GET /api/v1/reviews/rooms/:roomId/distribution
 * Get rating distribution for a room
 */
export async function getRoomRatingDistribution(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { roomId } = req.params;

    if (!roomId || isNaN(parseInt(roomId))) {
      res.status(400).json({ error: 'Invalid room ID' });
      return;
    }

    const distribution = await reviewsService.getRoomRatingDistribution(parseInt(roomId));

    res.status(200).json(distribution);
  } catch (error) {
    logger.error(`Error in getRoomRatingDistribution: ${error}`);
    res.status(500).json({ error: 'Failed to fetch rating distribution' });
  }
}

/**
 * GET /api/v1/reviews/users/:userId
 * Get reviews written by a user
 */
export async function getUserReviews(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { userId } = req.params;
    const { limit = '20', offset = '0' } = req.query;

    if (!userId || isNaN(parseInt(userId))) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }

    const reviews = await reviewsService.getUserReviews(
      parseInt(userId),
      Math.min(parseInt(limit as string) || 20, 100),
      parseInt(offset as string) || 0
    );

    res.status(200).json(reviews);
  } catch (error) {
    logger.error(`Error in getUserReviews: ${error}`);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
}

/**
 * GET /api/v1/reviews/:reviewId
 * Get specific review
 */
export async function getReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { reviewId } = req.params;

    if (!reviewId || isNaN(parseInt(reviewId))) {
      res.status(400).json({ error: 'Invalid review ID' });
      return;
    }

    const review = await reviewsService.getReviewById(parseInt(reviewId));

    if (!review) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }

    res.status(200).json(review);
  } catch (error) {
    logger.error(`Error in getReview: ${error}`);
    res.status(500).json({ error: 'Failed to fetch review' });
  }
}

/**
 * PATCH /api/v1/reviews/:reviewId
 * Update a review
 */
export async function updateReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { reviewId } = req.params;
    const { rating, comment } = req.body;

    if (!reviewId || isNaN(parseInt(reviewId))) {
      res.status(400).json({ error: 'Invalid review ID' });
      return;
    }

    if (rating === undefined && comment === undefined) {
      res.status(400).json({ error: 'At least one field must be provided' });
      return;
    }

    const updated = await reviewsService.updateReview(parseInt(reviewId), req.user.id, {
      ...(rating !== undefined && { rating }),
      ...(comment !== undefined && { comment }),
    });

    if (!updated) {
      res.status(500).json({ error: 'Failed to update review' });
      return;
    }

    logger.info(`Review updated by user ${req.user.id}`);
    res.status(200).json(updated);
  } catch (error: any) {
    logger.error(`Error in updateReview: ${error.message}`);
    res.status(400).json({ error: error.message || 'Failed to update review' });
  }
}

/**
 * DELETE /api/v1/reviews/:reviewId
 * Delete a review
 */
export async function deleteReview(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { reviewId } = req.params;

    if (!reviewId || isNaN(parseInt(reviewId))) {
      res.status(400).json({ error: 'Invalid review ID' });
      return;
    }

    const deleted = await reviewsService.deleteReview(parseInt(reviewId), req.user.id);

    if (!deleted) {
      res.status(500).json({ error: 'Failed to delete review' });
      return;
    }

    logger.info(`Review deleted by user ${req.user.id}`);
    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error: any) {
    logger.error(`Error in deleteReview: ${error.message}`);
    res.status(400).json({ error: error.message || 'Failed to delete review' });
  }
}
