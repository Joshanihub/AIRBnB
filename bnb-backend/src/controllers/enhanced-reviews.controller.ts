import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';

interface CreateReviewData {
  booking_id: number;
  rating: number;
  comment: string;
  categories?: {
    cleanliness: number;
    communication: number;
    check_in: number;
    accuracy: number;
    location: number;
    value: number;
  };
  images?: string[];
}

interface ReviewResponse {
  id: number;
  user: {
    id: number;
    name: string;
    avatar_url?: string | null;
  };
  rating: number;
  comment: string;
  created_at: string;
  helpful_votes: number;
  host_reply?: HostReply;
  verified_stay: boolean;
  categories?: {
    cleanliness: number;
    communication: number;
    check_in: number;
    accuracy: number;
    location: number;
    value: number;
  };
  images?: string[];
}

interface HostReply {
  id: number;
  content: string;
  created_at: string;
  host: {
    id: number;
    name: string;
    avatar_url?: string | null;
  };
}

export const getReviews = async (req: Request, res: Response) => {
  const { item_id } = req.params;
  const { page = 1, limit = 10, sort_by = 'recent' } = req.query;
  
  try {
    const itemId = parseInt(item_id);
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    // Determine sort order
    let orderBy: any = { created_at: 'desc' };
    switch (sort_by) {
      case 'helpful':
        orderBy = { helpful_votes: 'desc' };
        break;
      case 'rating_high':
        orderBy = { rating: 'desc' };
        break;
      case 'rating_low':
        orderBy = { rating: 'asc' };
        break;
      case 'recent':
      default:
        orderBy = { created_at: 'desc' };
        break;
    }
    
    // Get reviews with pagination
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { 
          OR: [
            { room_id: itemId },
            { booking_id: itemId }
          ]
        },
        include: {
          users: {
            select: { id: true, name: true, profile_picture_url: true }
          },
          HelpfulVote: {
            select: { user_id: true }
          },
          HostReply: {
            include: {
              users: {
                select: { id: true, name: true, profile_picture_url: true }
              }
            }
          },
          Booking: {
            select: { 
              check_in: true, 
              check_out: true,
              status: true
            }
          }
        },
        orderBy,
        skip,
        take: limitNum
      }),
      prisma.review.count({
        where: { 
          OR: [
            { room_id: itemId },
            { booking_id: itemId }
          ]
        }
      })
    ]);
    
    // Calculate summary statistics
    const summary = await calculateReviewSummary(itemId);
    
    // Format reviews
    const formattedReviews: ReviewResponse[] = reviews.map(review => ({
      id: review.id,
      user: {
        id: review.users.id,
        name: review.users.name || '',
        avatar_url: review.users.profile_picture_url
      },
      rating: review.rating,
      comment: review.comment || '',
      created_at: review.created_at.toISOString(),
      helpful_votes: review.HelpfulVote.length,
      host_reply: review.HostReply[0] ? {
        id: review.HostReply[0].id,
        content: review.HostReply[0].content,
        created_at: review.HostReply[0].created_at.toISOString(),
        host: {
          id: review.HostReply[0].users.id,
          name: review.HostReply[0].users.name || '',
          avatar_url: review.HostReply[0].users.profile_picture_url
        }
      } : undefined,
      verified_stay: review.Booking?.status === 'checked_out',
      categories: review.is_detailed ? {
        cleanliness: 5, // Would be stored in separate table
        communication: 5,
        check_in: 5,
        accuracy: 5,
        location: 5,
        value: 5
      } : undefined,
      images: [] // Would be stored in separate table
    }));
    
    res.json({
      reviews: formattedReviews,
      summary,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
    
  } catch (error: any) {
    logger.error('Get Reviews Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve reviews." });
  }
};

export const createReview = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const reviewData: CreateReviewData = req.body;
  
  try {
    // Validate booking exists and belongs to user
    const booking = await prisma.booking.findFirst({
      where: { 
        id: reviewData.booking_id,
        user_id: userId,
        status: 'checked_out'
      },
      include: {
        Review: true,
        Room: true
      }
    });
    
    if (!booking) {
      return res.status(404).json({ 
        message: "Booking not found or not eligible for review." 
      });
    }
    
    if (booking.Review) {
      return res.status(400).json({ 
        message: "Review already exists for this booking." 
      });
    }
    
    // Validate rating
    if (reviewData.rating < 1 || reviewData.rating > 5) {
      return res.status(400).json({ 
        message: "Rating must be between 1 and 5." 
      });
    }
    
    // Create review
    const review = await prisma.review.create({
      data: {
        booking_id: reviewData.booking_id,
        room_id: booking.room_id,
        user_id: userId,
        rating: reviewData.rating,
        comment: reviewData.comment,
        is_detailed: !!reviewData.categories,
        is_visible: true
      }
    });
    
    // Update room's average rating
    if (booking.room_id) {
      await updateRoomRating(booking.room_id);
    }
    
    // Update host's trust score
    if (booking.Room?.owner_id) {
      await updateHostTrustScore(booking.Room.owner_id);
    }
    
    // Store detailed categories if provided
    if (reviewData.categories) {
      await storeReviewCategories(review.id, reviewData.categories);
    }
    
    // Store review images if provided
    if (reviewData.images && reviewData.images.length > 0) {
      await storeReviewImages(review.id, reviewData.images);
    }
    
    res.status(201).json({
      message: "Review created successfully",
      review: {
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        created_at: review.created_at
      }
    });
    
  } catch (error: any) {
    logger.error('Create Review Error: ' + error.message);
    res.status(500).json({ message: "Failed to create review." });
  }
};

export const updateReview = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.id;
  const { rating, comment } = req.body;
  
  try {
    const reviewId = parseInt(id);
    
    // Find review and verify ownership
    const review = await prisma.review.findFirst({
      where: { id: reviewId, user_id: userId },
      include: { Room: true }
    });
    
    if (!review) {
      return res.status(404).json({ 
        message: "Review not found or unauthorized." 
      });
    }
    
    // Check if review is within editable timeframe (e.g., 48 hours)
    const hoursSinceCreation = (Date.now() - review.created_at.getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreation > 48) {
      return res.status(400).json({ 
        message: "Review can only be edited within 48 hours of creation." 
      });
    }
    
    // Update review
    const updatedReview = await prisma.review.update({
      where: { id: reviewId },
      data: {
        rating: rating !== undefined ? rating : review.rating,
        comment: comment !== undefined ? comment : review.comment
      }
    });
    
    // Update room's average rating
    if (review.room_id) {
      await updateRoomRating(review.room_id);
    }
    
    res.json({
      message: "Review updated successfully",
      review: updatedReview
    });
    
  } catch (error: any) {
    logger.error('Update Review Error: ' + error.message);
    res.status(500).json({ message: "Failed to update review." });
  }
};

export const deleteReview = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.id;
  
  try {
    const reviewId = parseInt(id);
    
    // Find review and verify ownership
    const review = await prisma.review.findFirst({
      where: { id: reviewId, user_id: userId },
      include: { Room: true }
    });
    
    if (!review) {
      return res.status(404).json({ 
        message: "Review not found or unauthorized." 
      });
    }
    
    // Delete review (cascade will handle related records)
    await prisma.review.delete({
      where: { id: reviewId }
    });
    
    // Update room's average rating
    if (review.room_id) {
      await updateRoomRating(review.room_id);
    }
    
    res.json({ message: "Review deleted successfully" });
    
  } catch (error: any) {
    logger.error('Delete Review Error: ' + error.message);
    res.status(500).json({ message: "Failed to delete review." });
  }
};

export const helpfulVote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.id;
  
  try {
    const reviewId = parseInt(id);
    
    // Check if user already voted
    const existingVote = await prisma.helpfulVote.findFirst({
      where: { review_id: reviewId, user_id: userId }
    });
    
    if (existingVote) {
      // Remove vote
      await prisma.helpfulVote.delete({
        where: { id: existingVote.id }
      });
      res.json({ message: "Vote removed", voted: false });
    } else {
      // Add vote
      await prisma.helpfulVote.create({
        data: { review_id: reviewId, user_id: userId }
      });
      res.json({ message: "Vote added", voted: true });
    }
    
  } catch (error: any) {
    logger.error('Helpful Vote Error: ' + error.message);
    res.status(500).json({ message: "Failed to process vote." });
  }
};

export const createHostReply = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user.id;
  const { content } = req.body;
  
  try {
    const reviewId = parseInt(id);
    
    // Find review and verify host ownership
    const review = await prisma.review.findFirst({
      where: { id: reviewId },
      include: { 
        Room: { select: { owner_id: true } },
        HostReply: true
      }
    });
    
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }
    
    if (review.Room?.owner_id !== userId) {
      return res.status(403).json({ message: "Only the host can reply to reviews." });
    }
    
    if (review.HostReply) {
      return res.status(400).json({ message: "Host reply already exists." });
    }
    
    // Create host reply
    const hostReply = await prisma.hostReply.create({
      data: {
        review_id: reviewId,
        host_id: userId,
        content,
        updated_at: new Date()
      }
    });
    
    res.status(201).json({
      message: "Host reply created successfully",
      reply: hostReply
    });
    
  } catch (error: any) {
    logger.error('Create Host Reply Error: ' + error.message);
    res.status(500).json({ message: "Failed to create host reply." });
  }
};

// Helper functions

async function calculateReviewSummary(itemId: number) {
  const reviews = await prisma.review.findMany({
    where: { 
      OR: [
        { room_id: itemId },
        { booking_id: itemId }
      ],
      is_visible: true
    },
    select: { rating: true }
  });
  
  if (reviews.length === 0) {
    return {
      avg_rating: 0,
      total_reviews: 0,
      rating_distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      sentiment_score: 0
    };
  }
  
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const avgRating = totalRating / reviews.length;
  
  // Calculate rating distribution
  const distribution = reviews.reduce((acc, review) => {
    acc[review.rating as keyof typeof acc] = (acc[review.rating as keyof typeof acc] || 0) + 1;
    return acc;
  }, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  
  // Simple sentiment score based on rating
  const sentimentScore = (avgRating - 3) / 2; // -1 to 1 scale
  
  return {
    avg_rating: Math.round(avgRating * 100) / 100,
    total_reviews: reviews.length,
    rating_distribution: distribution,
    sentiment_score: Math.round(sentimentScore * 100) / 100
  };
}

async function updateRoomRating(roomId: number) {
  const reviews = await prisma.review.findMany({
    where: { room_id: roomId, is_visible: true },
    select: { rating: true }
  });
  
  if (reviews.length === 0) {
    await prisma.room.update({
      where: { id: roomId },
      data: { 
        avg_rating: 0,
        review_count: 0
      }
    });
    return;
  }
  
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const avgRating = totalRating / reviews.length;
  
  await prisma.room.update({
    where: { id: roomId },
    data: { 
      avg_rating: avgRating,
      review_count: reviews.length
    }
  });
}

async function updateHostTrustScore(hostId: number) {
  // Get all reviews for host's properties
  const reviews = await prisma.review.findMany({
    where: {
      Room: { owner_id: hostId },
      is_visible: true
    },
    select: { rating: true }
  });
  
  if (reviews.length === 0) return;
  
  const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  
  // Update trust score based on average rating (simplified)
  const trustScore = Math.min(1.0, avgRating / 5);
  
  await prisma.user.update({
    where: { id: hostId },
    data: { trust_score: trustScore }
  });
}

async function storeReviewCategories(reviewId: number, categories: any) {
  // This would store detailed review categories in a separate table
  // For now, we'll just log it
  logger.info(`Storing review categories for review ${reviewId}:`, categories);
}

async function storeReviewImages(reviewId: number, images: string[]) {
  // This would store review images in a separate table
  // For now, we'll just log it
  logger.info(`Storing ${images.length} images for review ${reviewId}`);
}
