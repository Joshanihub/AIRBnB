import logger from '../utils/logger.js';
import supabaseAdmin from '../config/supabase.js';
import { aiService } from './ai.service.js';

interface ReviewInput {
  booking_id: string;
  room_id: string;
  rating: number;
  comment?: string;
}

interface Review {
  id: number;
  booking_id: string;
  room_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  is_visible: boolean;
  created_at: string;
  reviewer_name?: string;
  reviewer_picture?: string;
  room_name?: string;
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
      const { data: booking, error: bookingError } = await supabaseAdmin
        .from('bookings')
        .select('id, user_id, status, check_out')
        .eq('id', booking_id)
        .single();

      if (bookingError || !booking) {
        throw new Error('Booking not found');
      }

      if (booking.user_id !== userId) {
        throw new Error('You can only review your own bookings');
      }

      if (booking.status === 'cancelled') {
        throw new Error('Cannot review a cancelled booking');
      }

      // Check if checkout date has passed
      const checkoutDate = new Date(booking.check_out);
      if (checkoutDate > new Date()) {
        throw new Error('You can only review after checkout');
      }

      // Check if review already exists
      const { data: existingReview } = await supabaseAdmin
        .from('reviews')
        .select('id')
        .eq('booking_id', booking_id)
        .single();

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
      const { data: review, error: createError } = await supabaseAdmin
        .from('reviews')
        .insert({
          booking_id,
          room_id,
          user_id: userId,
          rating,
          comment: comment || null,
          sentiment,
          is_visible: true,
        })
        .select(`
          id, booking_id, room_id, user_id, rating, comment, sentiment,
          is_visible, created_at
        `)
        .single();

      if (createError) {
        logger.error(`Error creating review: ${createError.message}`);
        throw new Error(createError.message);
      }

      // Update room's average rating and review count
      await this.updateRoomRating(room_id);

      logger.info(`Review created: review_id=${review.id}, booking_id=${booking_id}`);
      return review as Review;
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
      const { data: reviews, error } = await supabaseAdmin
        .from('reviews')
        .select(`
          id, booking_id, room_id, user_id, rating, comment,
          is_visible, created_at,
          users:user_id(id, name, profile_picture_url),
          bookings:booking_id(check_out)
        `)
        .eq('room_id', roomId)
        .eq('is_visible', true)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching room reviews: ${error.message}`);
        throw new Error(error.message);
      }

      // Transform the response
      const formattedReviews = reviews.map((review: any) => ({
        id: review.id,
        booking_id: review.booking_id,
        room_id: review.room_id,
        rating: review.rating,
        comment: review.comment,
        created_at: review.created_at,
        reviewer_name: review.users?.name || 'Anonymous',
        reviewer_picture: review.users?.profile_picture_url || null,
        checkout_date: review.bookings?.check_out,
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
      const { data: reviews, error } = await supabaseAdmin
        .from('reviews')
        .select(`
          id, booking_id, room_id, user_id, rating, comment,
          is_visible, created_at,
          rooms:room_id(name),
          bookings:booking_id(check_out)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error(`Error fetching user reviews: ${error.message}`);
        throw new Error(error.message);
      }

      // Transform the response
      const formattedReviews = reviews.map((review: any) => ({
        id: review.id,
        booking_id: review.booking_id,
        room_id: review.room_id,
        user_id: review.user_id,
        rating: review.rating,
        comment: review.comment,
        is_visible: review.is_visible,
        created_at: review.created_at,
        room_name: review.rooms?.name,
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
      const { data: review, error } = await supabaseAdmin
        .from('reviews')
        .select(`
          id, booking_id, room_id, user_id, rating, comment,
          is_visible, created_at,
          users:user_id(name, profile_picture_url)
        `)
        .eq('id', reviewId)
        .single();

      if (error) {
        logger.error(`Error fetching review: ${error.message}`);
        return null;
      }

      const users = (review as any).users;
      const userData = Array.isArray(users) ? users[0] : users;

      return {
        ...review,
        reviewer_name: userData?.name,
        reviewer_picture: userData?.profile_picture_url,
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
    userId: string,
    updates: { rating?: number; comment?: string }
  ): Promise<Review | null> {
    try {
      // Check review ownership
      const { data: review, error: fetchError } = await supabaseAdmin
        .from('reviews')
        .select('id, user_id, room_id')
        .eq('id', reviewId)
        .single();

      if (fetchError || !review) {
        throw new Error('Review not found');
      }

      if (review.user_id !== userId) {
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
        updated_at: new Date().toISOString(),
      };

      if (updates.rating !== undefined) updateData.rating = updates.rating;
      if (updates.comment !== undefined) updateData.comment = updates.comment;

      const { data: updated, error: updateError } = await supabaseAdmin
        .from('reviews')
        .update(updateData)
        .eq('id', reviewId)
        .select(`
          id, booking_id, room_id, user_id, rating, comment,
          is_visible, created_at
        `)
        .single();

      if (updateError) {
        logger.error(`Error updating review: ${updateError.message}`);
        throw new Error(updateError.message);
      }

      // Update room rating
      await this.updateRoomRating(review.room_id);

      logger.info(`Review updated: review_id=${reviewId}`);
      return updated as Review;
    } catch (error) {
      logger.error(`Exception in updateReview: ${error}`);
      throw error;
    }
  }

  /**
   * Delete a review
   */
  async deleteReview(reviewId: string, userId: string): Promise<boolean> {
    try {
      // Check review ownership
      const { data: review, error: fetchError } = await supabaseAdmin
        .from('reviews')
        .select('id, user_id, room_id')
        .eq('id', reviewId)
        .single();

      if (fetchError || !review) {
        throw new Error('Review not found');
      }

      if (review.user_id !== userId) {
        throw new Error('You can only delete your own reviews');
      }

      const { error: deleteError } = await supabaseAdmin
        .from('reviews')
        .delete()
        .eq('id', reviewId);

      if (deleteError) {
        logger.error(`Error deleting review: ${deleteError.message}`);
        throw new Error(deleteError.message);
      }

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
      const { data: reviews, error } = await supabaseAdmin
        .from('reviews')
        .select('rating')
        .eq('room_id', roomId)
        .eq('is_visible', true);

      if (error) {
        logger.error(`Error fetching reviews for rating update: ${error.message}`);
        return;
      }

      if (!reviews || reviews.length === 0) {
        // No reviews, reset to 0
        await supabaseAdmin
          .from('rooms')
          .update({ avg_rating: 0, review_count: 0 })
          .eq('id', roomId);
        return;
      }

      // Calculate average
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

      // Update room with new average and count
      const { error: updateError } = await supabaseAdmin
        .from('rooms')
        .update({
          avg_rating: Math.round(avgRating * 100) / 100,
          review_count: reviews.length,
        })
        .eq('id', roomId);

      if (updateError) {
        logger.error(`Error updating room rating: ${updateError.message}`);
      }
    } catch (error) {
      logger.error(`Exception in updateRoomRating: ${error}`);
    }
  }

  /**
   * Get rating distribution for a room
   */
  async getRoomRatingDistribution(roomId: string): Promise<any> {
    try {
      const { data: reviews, error } = await supabaseAdmin
        .from('reviews')
        .select('rating')
        .eq('room_id', roomId)
        .eq('is_visible', true);

      if (error) {
        logger.error(`Error fetching rating distribution: ${error.message}`);
        throw new Error(error.message);
      }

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

      reviews.forEach((review: any) => {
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
