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
          tagList.length > 0 ? { experience_tags: { hasSome: tagList } } : {},
        ]
      },
      include: {
        images: true,
        services: { include: { service: true } },
        reviews: {
          where: { is_visible: true },
          include: { user: { select: { name: true, profile_picture_url: true, trust_score: true } } }
        },
        owner: {
          select: {
            name: true,
            is_superhost: true,
            trust_score: true,
            is_verified: true
          }
        }
      },
      // 🚀 SPOTLIGHT BOOST: Prioritize boosted listings
      orderBy: [
          { is_spotlight: 'desc' },
          { created_at: 'desc' }
      ]
    });

    let processedRooms = rooms.map(room => {
      const avgRating = room.reviews.length > 0
        ? room.reviews.reduce((acc: number, rev: any) => acc + rev.rating, 0) / room.reviews.length
        : 0;

      let outcomeMatchScore = 0;
      if (outcomeList.length > 0 && room.outcomes) {
        const roomOutcomes = room.outcomes as Record<string, number>;
        outcomeList.forEach(outcome => {
          outcomeMatchScore += roomOutcomes[outcome] || 0;
        });
      }

      return {
        ...room,
        avgRating: Number(avgRating.toFixed(2)),
        isGuestFavorite: avgRating >= 4.8 && room.reviews.length >= 5,
        outcomeMatchScore,
        trustFactor: {
            hostScore: room.owner.trust_score,
            hostVerified: room.owner.is_verified,
            listingScore: avgRating * 20
        },
        premiumMeta: {
            hasSmartIntelligence: true,
            matchPrecision: "High",
            exclusiveDealAvailable: room.price_per_night > 200
        }
      };
    });

    if (outcomeList.length > 0) {
        processedRooms.sort((a, b) => {
            if (a.is_spotlight === b.is_spotlight) return b.outcomeMatchScore - a.outcomeMatchScore;
            return a.is_spotlight ? -1 : 1;
        });
    }

    res.json({ data: processedRooms });
  } catch (error: any) {
    logger.error('Search rooms error: ' + error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getOutcomeCategories = async (req: Request, res: Response) => {
    try {
        const categories = await prisma.outcomeCategory.findMany({
            where: { is_active: true },
            select: {
                id: true,
                name: true,
                label: true,
                icon: true,
                is_premium: true
            },
            orderBy: { created_at: 'asc' }
        });

        const formattedCategories = categories.map((cat: any) => ({
            id: cat.name,
            label: cat.label,
            icon: cat.icon,
            isPremium: cat.is_premium
        }));

        res.json(formattedCategories);
    } catch (error: any) {
        logger.error('Get outcome categories error: ' + error.message);
        res.status(500).json({ message: error.message });
    }
};
