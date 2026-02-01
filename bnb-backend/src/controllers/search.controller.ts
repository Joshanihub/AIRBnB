import { Request, Response } from 'express';
import { OptionalAuthRequest } from '../middleware/optional-auth.middleware';
import prisma from '../config/db';
import logger from '../utils/logger';
import { SubscriptionService } from '../services/subscription.service';

export const searchRooms = async (req: OptionalAuthRequest, res: Response) => {
  const {
    q,
    minPrice,
    maxPrice,
    capacity,
    amenities,
    outcomes,
    experience_tags,
    currency = 'USD'
  } = req.query;

  const userId = req.user?.id;

  try {
    // 2️⃣ PSYCHOLOGY: Check for gated filters
    const outcomeList = outcomes ? String(outcomes).split(',') : [];
    if (outcomeList.length > 0 && userId) {
        const hasAdvancedFilters = await SubscriptionService.checkFeatureAccess(userId, 'ADVANCED_FILTERS');
        if (!hasAdvancedFilters) {
            // We allow the search but mark it as a "Plus" feature in the UI or limit results
            logger.info(`User ${userId} using advanced filters without Plus plan`);
        }
    }

    const tagList = experience_tags ? String(experience_tags).split(',') : [];

    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        AND: [
          q ? {
            OR: [
              { name: { contains: String(q), mode: 'insensitive' } },
              { address: { contains: String(q), mode: 'insensitive' } },
              { description: { contains: String(q), mode: 'insensitive' } },
            ]
          } : {},
          minPrice ? { price_per_night: { gte: parseInt(String(minPrice)) } } : {},
          maxPrice ? { price_per_night: { lte: parseInt(String(maxPrice)) } } : {},
          capacity ? { capacity: { gte: parseInt(String(capacity)) } } : {},
          tagList.length > 0 ? {} : {},
        ]
      },
      include: {
        images: true,
        services: { include: { service: true } },
        reviews: {
          where: { is_visible: true },
          include: { user: { select: { name: true, profile_picture_url: true } } }
        },
        owner: {
          select: {
            name: true,
            is_superhost: true
          }
        }
      }
    });

    let processedRooms = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / room.reviews.length
        : 0;

      return {
        ...room,
        avgRating: Number(avgRating.toFixed(2)),
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5,
        outcomeMatchScore: 0,
        trustFactor: {
            hostScore: 0,
            hostVerified: false,
            listingScore: avgRating * 20
        },
        // 1️⃣ LOSS AVERSION: Signal that intelligence is available but hidden
        premiumMeta: {
            hasSmartIntelligence: true,
            matchPrecision: "High",
            exclusiveDealAvailable: room.price_per_night > 200
        }
      };
    });

    if (outcomeList.length > 0) {
        processedRooms.sort((a, b) => b.outcomeMatchScore - a.outcomeMatchScore);
    }

    res.json({ data: processedRooms });
  } catch (error: any) {
    logger.error('Search rooms error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getOutcomeCategories = async (req: OptionalAuthRequest, res: Response) => {
    const categories = [
        { id: 'remote_work', label: 'Perfect for Remote Work', icon: 'laptop', isPremium: false },
        { id: 'wellness', label: 'Wellness & Recovery', icon: 'heart', isPremium: true },
        { id: 'family', label: 'Family Bonding', icon: 'users', isPremium: false },
        { id: 'adventure', label: 'Adventure Basecamp', icon: 'mountain', isPremium: true },
        { id: 'long_stay', label: 'Designed for Long Stays', icon: 'calendar', isPremium: true }
    ];
    res.json(categories);
};
