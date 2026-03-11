import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { AIOpsService } from '../services/ai-ops.service.js';
import { TrustService } from '../services/trust.service.js';

export const getRoomReviews = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { page = 1, limit = 10, sort = 'recent' } = req.query;

  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) }
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const skip = (Number(page) - 1) * Number(limit);
    let orderBy = {};

    switch (sort) {
      case 'recent':
        orderBy = { created_at: 'desc' };
        break;
      case 'rating_high':
        orderBy = { rating: 'desc' };
        break;
      case 'rating_low':
        orderBy = { rating: 'asc' };
        break;
      default:
        orderBy = { created_at: 'desc' };
    }

    const reviews = await prisma.review.findMany({
      where: {
        room_id: parseInt(roomId),
        is_visible: true
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            is_verified: true,
            trust_score: true
          } as any
        },
        HostReply: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                profile_picture_url: true
              }
            }
          }
        },
        _count: {
          select: { HelpfulVote: true }
        }
      },
      orderBy,
      skip,
      take: Number(limit)
    });

    const total = await prisma.review.count({
      where: {
        room_id: parseInt(roomId),
        is_visible: true
      }
    });

    res.json({
      reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    logger.error('Get room reviews error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getRoomReviewStats = async (req: Request, res: Response) => {
  const { roomId } = req.params;

  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      select: {
        avg_rating: true,
        review_count: true
      }
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const reviews = await prisma.review.findMany({
      where: {
        room_id: parseInt(roomId),
        is_visible: true
      },
      select: {
        rating: true,
        created_at: true
      }
    });

    const totalReviews = reviews.length;
    const avgRating = room.avg_rating || 0;

    // Calculate rating distribution
    const ratingCounts = [0, 0, 0, 0, 0];
    reviews.forEach(review => {
      ratingCounts[review.rating - 1]++;
    });

    const ratingDistribution = ratingCounts.map((count, index) => ({
      rating: index + 1,
      count,
      percentage: totalReviews > 0 ? (count / totalReviews) * 100 : 0
    }));

    // Calculate guest favorite status
    const isGuestFavorite = Number(avgRating) >= 4.8 && totalReviews >= 5;

    res.json({
      totalReviews,
      avgRating: Math.round(Number(avgRating) * 10) / 10,
      ratingDistribution,
      isGuestFavorite,
      recentReviews: reviews.filter(r => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return r.created_at >= thirtyDaysAgo;
      }).length
    });
  } catch (error: any) {
    logger.error('Get room review stats error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const createReview = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { rating, comment } = req.body;
  const user_id = (req as any).user.id;

  try {
    // Verify user has a completed booking for this room
    const booking = await prisma.booking.findFirst({
      where: {
        user_id,
        room_id: parseInt(roomId),
        status: 'checked_out',
        check_out: { lte: new Date() }
      }
    });

    if (!booking) {
      return res.status(403).json({ 
        message: "You can only review rooms you have stayed at" 
      });
    }

    // Check if user already reviewed this room
    const existingReview = await prisma.review.findFirst({
      where: {
        user_id,
        room_id: parseInt(roomId)
      }
    });

    if (existingReview) {
      return res.status(400).json({ 
        message: "You have already reviewed this room" 
      });
    }

    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          user_id,
          room_id: parseInt(roomId),
          booking_id: booking.id,
          rating: Number(rating),
          comment: comment?.trim() || null,
          is_visible: true,
          is_detailed: (comment?.trim().length || 0) > 50
        } as any,
        include: {
          users: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true
            }
          }
        }
      });

      // Update room's average rating and count
      const allReviews = await tx.review.findMany({
        where: { 
          room_id: parseInt(roomId), 
          is_visible: true 
        },
        select: { rating: true }
      });

      const newAvgRating = allReviews.reduce((acc, rev) => acc + rev.rating, 0) / allReviews.length;

      await tx.room.update({
        where: { id: parseInt(roomId) },
        data: { 
          avg_rating: newAvgRating,
          review_count: allReviews.length
        }
      });

      // 6️⃣ POST-STAY INTELLIGENCE: Trigger AI analysis
      await AIOpsService.analyzePostStayIntelligence(booking.id);

      // 1️⃣ TRUST AS A PRODUCT: Recalculate trust scores for both guest and host
      await TrustService.recalculateUserTrustScore(user_id);
      const room = await tx.room.findUnique({ where: { id: parseInt(roomId) }, select: { owner_id: true } });
      if (room) await TrustService.recalculateUserTrustScore(room.owner_id);

      // Create audit log
      await tx.auditLog.create({
        data: {
          user_id,
          action: 'CREATE',
          entity: 'review',
          entity_id: newReview.id,
          new_values: { rating: Number(rating), comment: comment?.trim() },
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });

      return newReview;
    });

    res.status(201).json(review);
  } catch (error: any) {
    logger.error('Create review error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const updateReview = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const { rating, comment } = req.body;
  const user_id = (req as any).user.id;

  try {
    const review = await prisma.review.findFirst({
      where: {
        id: parseInt(reviewId),
        user_id
      }
    });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const updatedReview = await prisma.$transaction(async (tx) => {
      const old_values = { rating: review.rating, comment: review.comment };
      
      const updated = await tx.review.update({
        where: { id: parseInt(reviewId) },
        data: {
          rating: rating ? Number(rating) : review.rating,
          comment: comment !== undefined ? (comment?.trim() || null) : review.comment
        },
        include: {
          users: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true
            }
          }
        }
      });

      // Recalculate room average rating
      const allReviews = await tx.review.findMany({
        where: { 
          room_id: review.room_id, 
          is_visible: true 
        },
        select: { rating: true }
      });

      const newAvgRating = allReviews.reduce((acc, rev) => acc + rev.rating, 0) / allReviews.length;

      await tx.room.update({
        where: { id: review.room_id || undefined },
        data: { 
          avg_rating: newAvgRating,
          review_count: allReviews.length
        }
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          user_id,
          action: 'UPDATE',
          entity: 'review',
          entity_id: parseInt(reviewId),
          old_values,
          new_values: { 
            rating: rating ? Number(rating) : review.rating, 
            comment: comment !== undefined ? (comment?.trim() || null) : review.comment 
          },
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });

      return updated;
    });

    res.json(updatedReview);
  } catch (error: any) {
    logger.error('Update review error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const deleteReview = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const user_id = (req as any).user.id;

  try {
    const review = await prisma.review.findFirst({
      where: {
        id: parseInt(reviewId),
        user_id
      }
    });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({
        where: { id: parseInt(reviewId) }
      });

      // Recalculate room average rating
      const allReviews = await tx.review.findMany({
        where: { 
          room_id: review.room_id, 
          is_visible: true 
        },
        select: { rating: true }
      });

      const newAvgRating = allReviews.length > 0 
        ? allReviews.reduce((acc, rev) => acc + rev.rating, 0) / allReviews.length
        : 0;

      await tx.room.update({
        where: { id: review.room_id || undefined },
        data: { 
          avg_rating: newAvgRating,
          review_count: allReviews.length
        }
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          user_id,
          action: 'DELETE',
          entity: 'review',
          entity_id: parseInt(reviewId),
          old_values: { rating: review.rating, comment: review.comment },
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });
    });

    res.json({ message: "Review deleted successfully" });
  } catch (error: any) {
    logger.error('Delete review error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const markReviewHelpful = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const user_id = (req as any).user.id;

  try {
    const existingVote = await prisma.helpfulVote.findFirst({
      where: {
        user_id,
        review_id: parseInt(reviewId)
      }
    });

    if (existingVote) {
      // Remove vote
      await prisma.helpfulVote.delete({
        where: { id: existingVote.id }
      });
      res.json({ helpful: false });
    } else {
      // Add vote
      await prisma.helpfulVote.create({
        data: {
          user_id,
          review_id: parseInt(reviewId)
        }
      });
      res.json({ helpful: true });
    }
  } catch (error: any) {
    logger.error('Mark review helpful error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const addHostReply = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const { content } = req.body;
  const user_id = (req as any).user.id;

  try {
    // Get the review and verify user is the host of the room
    const review = await prisma.review.findUnique({
      where: { id: parseInt(reviewId) },
      include: {
        Room: {
          select: { owner_id: true }
        }
      }
    });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.Room && review.Room.owner_id !== user_id) {
      return res.status(403).json({ 
        message: "Only the host can reply to reviews" 
      });
    }

    const hostReply = await prisma.hostReply.create({
      data: {
        review_id: parseInt(reviewId),
        host_id: user_id,
        content: content.trim(),
        updated_at: new Date()
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true
          }
        }
      }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        user_id,
        action: 'CREATE',
        entity: 'host_reply',
        entity_id: hostReply.id,
        new_values: { content: content.trim() },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.status(201).json(hostReply);
  } catch (error: any) {
    logger.error('Add host reply error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const updateHostReply = async (req: Request, res: Response) => {
  const { reviewId, replyId } = req.params;
  const { content } = req.body;
  const user_id = (req as any).user.id;

  try {
    const hostReply = await prisma.hostReply.findFirst({
      where: {
        id: parseInt(replyId),
        host_id: user_id
      }
    });

    if (!hostReply) {
      return res.status(404).json({ message: "Host reply not found" });
    }

    const updatedReply = await prisma.hostReply.update({
      where: { id: parseInt(replyId) },
      data: { 
        content: content.trim(),
        updated_at: new Date()
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true
          }
        }
      }
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        user_id,
        action: 'UPDATE',
        entity: 'host_reply',
        entity_id: parseInt(replyId),
        old_values: { content: hostReply.content },
        new_values: { content: content.trim() },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.json(updatedReply);
  } catch (error: any) {
    logger.error('Update host reply error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getAllReviewsAdmin = async (req: Request, res: Response) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        users: { select: { id: true, name: true, profile_picture_url: true } },
        Room: { select: { id: true, name: true } }
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(reviews);
  } catch (error: any) {
    logger.error('Get all reviews error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const setReviewVisibility = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  const { is_visible } = req.body;
  try {
    const review = await prisma.review.update({
      where: { id: parseInt(reviewId) },
      data: { is_visible: Boolean(is_visible) }
    });
    res.json(review);
  } catch (error: any) {
    logger.error('Set review visibility error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const deleteReviewAdmin = async (req: Request, res: Response) => {
  const { reviewId } = req.params;
  try {
    await prisma.review.delete({
      where: { id: parseInt(reviewId) }
    });
    res.json({ message: 'Review deleted' });
  } catch (error: any) {
    logger.error('Admin delete review error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getMyReviews = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;

  try {
    const reviews = await prisma.review.findMany({
      where: { user_id },
      include: {
        Room: {
          select: { id: true, name: true, address: true }
        },
        _count: {
          select: { HelpfulVote: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    res.json(reviews);
  } catch (error: any) {
    logger.error('Get my reviews error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getServiceReviews = async (req: Request, res: Response) => {
  const { serviceId } = req.params;
  const { page = 1, limit = 10, sort = 'recent' } = req.query;

  try {
    // For now, return empty array since services don't have reviews yet
    // This can be extended later when service reviews are implemented
    res.json([]);
  } catch (error: any) {
    logger.error('Get service reviews error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};
