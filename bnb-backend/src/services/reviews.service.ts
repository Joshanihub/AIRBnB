import logger from '../utils/logger.js';
import { prisma } from './prisma.service.js';
import { aiService } from './ai.service.js';

interface ReviewInput {
  booking_id: string;
  room_id: string;
  rating: number;
  comment?: string;
}

interface Review {
  id: string;
  booking_id: string;
  room_id: string;
  reviewerId: string;
  rating: number;
  comment: string | null;
  status: string;
  created_at: Date;
  reviewerName?: string;
  reviewerPicture?: string;
  roomName?: string;
}

class ReviewsService {
  /**
   * Create a review for a booking
   */
  async createReview(userId: string, input: ReviewInput): Promise<Review | null> {
    try {
      const { booking_id, room_id, rating, comment } = input;

      // Validate rating
      if (!rating || rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Validate comment length
      if (comment && comment.length > 2000) {
        throw new Error('Comment cannot exceed 2000 characters');
      }

      // Check if booking exists and belongs to user
      const booking = await prisma.bookings.findUnique({
        where: { id: booking_id },
        select: { id: true, guest_id: true, status: true, check_out: true }
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.guest_id !== userId) {
        throw new Error('You can only review your own bookings');
      }

      if (booking.status === 'CANCELLED') {
        throw new Error('Cannot review a cancelled booking');
      }

      // Check if checkout date has passed
      if (booking.check_out > new Date()) {
        throw new Error('You can only review after checkout');
      }

      // Check if review already exists
      const existingReview = await prisma.reviews.findFirst({
        where: { booking_id }
      });

      if (existingReview) {
        throw new Error('You have already reviewed this booking');
      }

      // Analyze sentiment if there is a comment
      let sentiment = 'NEUTRAL';
      if (comment && comment.trim().length >= 5) {
        try {
          sentiment = await aiService.analyzeReviewSentiment(comment);
        } catch (err) {
          logger.warn(`Failed to analyze sentiment for review: ${err}`);
        }
      } else if (rating >= 4) {
        sentiment = 'POSITIVE';
      } else if (rating <= 2) {
        sentiment = 'NEGATIVE';
      }

      // Create the review
      const review = await prisma.reviews.create({
        data: {
          id: crypto.randomUUID(),
          booking_id,
          room_id,
          reviewer_id: userId,
          rating,
          comment: comment || null,
          status: 'PUBLISHED',
          created_at: new Date(),
          updated_at: new Date(),
        },
        select: {
          id: true,
          booking_id: true,
          room_id: true,
          reviewer_id: true,
          rating: true,
          comment: true,
          status: true,
          created_at: true
        }
      });

      // Update room's average rating and review count
      await this.updateRoomRating(room_id);

      logger.info(`Review created: review_id=${review.id}, booking_id=${booking_id}`);
      return { ...review, reviewerId: review.reviewer_id } as Review;
    } catch (error) {
      logger.error(`Exception in createReview: ${error}`);
      throw error;
    }
  }

  /**
   * Get reviews for a room
   */
  async getRoomReviews(roomId: string, limit: number = 20, offset: number = 0): Promise<any[]> {
    try {
      const reviews = await prisma.reviews.findMany({
        where: {
          room_id: roomId,
          status: 'PUBLISHED'
        },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          },
          bookings: {
            select: {
              check_out: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      // Transform the response
      const formattedReviews = reviews.map((review) => ({
        id: review.id,
        booking_id: review.booking_id,
        room_id: review.room_id,
        rating: review.rating,
        comment: review.comment,
        created_at: review.created_at,
        reviewerName: review.users?.name || 'Anonymous',
        reviewerPicture: review.users?.avatar || null,
        checkoutDate: review.bookings?.check_out,
      }));

      return formattedReviews;
    } catch (error) {
      logger.error(`Exception in getRoomReviews: ${error}`);
      throw error;
    }
  }

  /**
   * Get reviews by user (reviews they've written)
   */
  async getUserReviews(userId: string, limit: number = 20, offset: number = 0): Promise<Review[]> {
    try {
      const reviews = await prisma.reviews.findMany({
        where: { reviewer_id: userId },
        include: {
          rooms: {
            select: { title: true }
          },
          bookings: {
            select: { check_out: true }
          }
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      });

      // Transform the response
      const formattedReviews = reviews.map((review) => ({
        id: review.id,
        booking_id: review.booking_id,
        room_id: review.room_id,
        reviewerId: review.reviewer_id,
        rating: review.rating,
        comment: review.comment,
        status: review.status,
        created_at: review.created_at,
        roomName: review.rooms?.title,
      }));

      return formattedReviews as Review[];
    } catch (error) {
      logger.error(`Exception in getUserReviews: ${error}`);
      throw error;
    }
  }

  /**
   * Get review details
   */
  async getReviewById(reviewId: string): Promise<Review | null> {
    try {
      const review = await prisma.reviews.findUnique({
        where: { id: reviewId },
        include: {
          users: {
            select: {
              name: true,
              avatar: true
            }
          }
        }
      });

      if (!review) {
        logger.error('Review not found');
        return null;
      }

      return {
        ...review,
        reviewerId: review.reviewer_id,
        reviewerName: review.users?.name,
        reviewerPicture: review.users?.avatar,
      } as Review;
    } catch (error) {
      logger.error(`Exception in getReviewById: ${error}`);
      return null;
    }
  }

  /**
   * Update a review
   */
  async updateReview(
    reviewId: string,
    user_id: string,
    updates: { rating?: number; comment?: string }
  ): Promise<Review | null> {
    try {
      // Check review ownership
      const review = await prisma.reviews.findUnique({
        where: { id: reviewId },
        select: { id: true, reviewer_id: true, room_id: true }
      });

      if (!review) {
        throw new Error('Review not found');
      }

      if (review.reviewer_id !== user_id) {
        throw new Error('You can only edit your own reviews');
      }

      // Validate inputs
      if (updates.rating !== undefined && (updates.rating < 1 || updates.rating > 5)) {
        throw new Error('Rating must be between 1 and 5');
      }

      if (updates.comment !== undefined && updates.comment.length > 2000) {
        throw new Error('Comment cannot exceed 2000 characters');
      }

      const updateData: any = {
        updated_at: new Date(),
      };

      if (updates.rating !== undefined) updateData.rating = updates.rating;
      if (updates.comment !== undefined) updateData.comment = updates.comment;

      const updated = await prisma.reviews.update({
        where: { id: reviewId },
        data: updateData,
        select: {
          id: true,
          booking_id: true,
          room_id: true,
          reviewer_id: true,
          rating: true,
          comment: true,
          status: true,
          created_at: true
        }
      });

      // Update room rating
      await this.updateRoomRating(review.room_id);

      logger.info(`Review updated: review_id=${reviewId}`);
      return updated as any as Review;
    } catch (error) {
      logger.error(`Exception in updateReview: ${error}`);
      throw error;
    }
  }

  /**
   * Delete a review
   */
  async deleteReview(reviewId: string, user_id: string): Promise<boolean> {
    try {
      // Check review ownership
      const review = await prisma.reviews.findUnique({
        where: { id: reviewId },
        select: { id: true, reviewer_id: true, room_id: true }
      });

      if (!review) {
        throw new Error('Review not found');
      }

      if (review.reviewer_id !== user_id) {
        throw new Error('You can only delete your own reviews');
      }

      await prisma.reviews.delete({
        where: { id: reviewId }
      });

      // Update room rating
      await this.updateRoomRating(review.room_id);

      logger.info(`Review deleted: review_id=${reviewId}`);
      return true;
    } catch (error) {
      logger.error(`Exception in deleteReview: ${error}`);
      throw error;
    }
  }

  /**
   * Update room's average rating and review count
   */
  private async updateRoomRating(roomId: string): Promise<void> {
    try {
      // Get all reviews for the room
      const reviews = await prisma.reviews.findMany({
        where: {
          room_id: roomId,
          status: 'PUBLISHED'
        },
        select: { rating: true }
      });

      if (!reviews || reviews.length === 0) {
        // No reviews, reset to 0
        await prisma.rooms.update({
          where: { id: roomId },
          data: {
            avg_rating: 0,
            review_count: 0
          }
        });
        return;
      }

      // Calculate average
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

      // Update room with new average and count
      await prisma.rooms.update({
        where: { id: roomId },
        data: {
          avg_rating: Math.round(avgRating * 100) / 100,
          review_count: reviews.length
        }
      });
    } catch (error) {
      logger.error(`Exception in updateRoomRating: ${error}`);
    }
  }

  /**
   * Get rating distribution for a room
   */
  async getRoomRatingDistribution(roomId: string): Promise<any> {
    try {
      const reviews = await prisma.reviews.findMany({
        where: {
          room_id: roomId,
          status: 'PUBLISHED'
        },
        select: { rating: true }
      });

      const distribution = {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0,
        total: reviews?.length || 0,
        average: 0,
      };

      if (!reviews || reviews.length === 0) {
        return distribution;
      }

      reviews.forEach((review) => {
        distribution[review.rating as keyof typeof distribution]++;
      });

      distribution.average = Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 100) / 100;

      return distribution;
    } catch (error) {
      logger.error(`Exception in getRoomRatingDistribution: ${error}`);
      throw error;
    }
  }
}

export default new ReviewsService();
