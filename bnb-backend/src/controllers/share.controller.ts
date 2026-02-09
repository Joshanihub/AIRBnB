import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

export const getRoomShareData = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { ref } = req.query;

  try {
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      include: {
        RoomImage: true,
        users: {
          select: {
            id: true,
            name: true,
            business_name: true,
            is_superhost: true
          }
        }
      }
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // Get reviews for rating calculation
    const reviews = await prisma.review.findMany({
      where: { 
        room_id: parseInt(roomId),
        is_visible: true 
      }
    });
    
    const avgRating = reviews.length > 0
      ? reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / reviews.length
      : 0;

    // Track referral if provided
    if (ref && typeof ref === 'string') {
      await prisma.shareClick.create({
        data: {
          share_id: ref,
          clicked_at: new Date(),
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });
    }

    res.json({
      room: {
        ...room,
        avgRating,
        isGuestFavorite: avgRating >= 4.8 && reviews.length >= 5
      }
    });
  } catch (error: any) {
    logger.error('Get share data error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const generateShareLink = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { type = 'room', customMessage } = req.body;
  const user_id = (req as any).user.id;

  try {
    const shareId = uuidv4();
    
    const share = await prisma.share.create({
      data: {
        id: shareId,
        user_id,
        type,
        entity_id: parseInt(roomId),
        custom_message: customMessage,
        created_at: new Date()
      }
    });

    const shareUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/rooms/${roomId}?ref=${shareId}`;
    
    res.json({
      shareId: share.id,
      shareUrl,
      shortUrl: `${process.env.FRONTEND_URL}/s/${share.id}`
    });
  } catch (error: any) {
    logger.error('Generate share link error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const trackShareClick = async (req: Request, res: Response) => {
  const { type, id } = req.params;
  const { ref } = req.query;

  try {
    if (ref && typeof ref === 'string') {
      await prisma.shareClick.create({
        data: {
          share_id: ref,
          clicked_at: new Date(),
          ip_address: req.ip,
          user_agent: req.get('User-Agent')
        }
      });

      // Update click count
      await prisma.share.update({
        where: { id: ref },
        data: { clicks: { increment: 1 } }
      });
    }

    res.json({ success: true });
  } catch (error: any) {
    logger.error('Track share click error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getMyShares = async (req: Request, res: Response) => {
  const user_id = (req as any).user.id;

  try {
    const shares = await prisma.share.findMany({
      where: { user_id },
      orderBy: { created_at: 'desc' }
    });

    res.json(shares);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const claimReferral = async (req: Request, res: Response) => {
  const { referralCode } = req.body;
  const user_id = (req as any).user.id;

  try {
    // Check if referral code exists and is valid
    const referral = await prisma.referral.findUnique({
      where: { id: referralCode }
    });

    if (!referral) {
      return res.status(404).json({ message: "Invalid referral code" });
    }

    if (referral.expires_at && referral.expires_at < new Date()) {
      return res.status(400).json({ message: "Referral code has expired" });
    }

    // Check if user already claimed this referral
    const existingClaim = await prisma.referralClaim.findFirst({
      where: {
        referral_id: referral.id,
        referred_user_id: user_id
      }
    });

    if (existingClaim) {
      return res.status(400).json({ message: "You have already claimed this referral" });
    }

    // Create referral claim
    await prisma.referralClaim.create({
      data: {
        referral_id: referral.id,
        referred_user_id: user_id,
        claimed_at: new Date()
      }
    });

    // Award referral bonus (could be credits, discounts, etc.)
    // This would depend on your business logic
    await prisma.user.update({
      where: { id: user_id },
      data: {
        referral_credits: { increment: referral.reward_amount || 10 }
      }
    });

    res.json({
      success: true,
      reward: referral.reward_amount || 10,
      message: "Referral claimed successfully!"
    });
  } catch (error: any) {
    logger.error('Claim referral error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};
