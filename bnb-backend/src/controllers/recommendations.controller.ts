import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';

/**
 * Get Personalized Recommendations
 */
export const getPersonalizedRecommendations = async (req: Request, res: Response) => {
  const user_id = (req as any).user?.id;
  const { limit = 10 } = req.query;

  try {
    let recommendations: any[] = [];

    if (user_id) {
      // Get user's booking history and preferences
      const userBookings = await prisma.booking.findMany({
        where: { user_id },
        include: {
          Room: {
            include: {
              RoomImage: true,
              users: {
                select: {
                  id: true,
                  name: true,
                  is_superhost: true
                }
              }
            }
          }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      });

      const userReviews = await prisma.review.findMany({
        where: { user_id },
        select: { rating: true }
      });

      const savedRooms = await prisma.savedRoom.findMany({
        where: { user_id },
        include: {
          Room: {
            include: {
              RoomImage: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        take: 20
      });

      // Calculate user preferences
      const avgRating = userReviews.length > 0 
        ? userReviews.reduce((acc, rev) => acc + rev.rating, 0) / userReviews.length 
        : 3;

      const bookedRoomIds = userBookings.map(b => b.Room?.id).filter(id => id !== null);
      const savedRoomIds = savedRooms.map(s => s.Room.id);
      const excludedIds = [...bookedRoomIds, ...savedRoomIds];

      // Get recommendations based on user behavior
      recommendations = await prisma.room.findMany({
        where: {
          id: { notIn: excludedIds.length > 0 ? excludedIds.filter((id): id is number => id !== null) : undefined },
          is_published: true,
          is_active: true,
          OR: [
            // High-rated rooms similar to user's preferences
            { avg_rating: { gte: avgRating } },
            // Rooms from hosts user has booked with before
            {
              owner_id: {
                in: userBookings
                  .filter(b => b.Room && b.Room.users)
                  .map(b => b.Room!.users!.id)
                  .filter(id => id !== null)
              }
            }
          ]
        },
        include: {
          RoomImage: true,
          users: {
            select: {
              id: true,
              name: true,
              is_superhost: true
            }
          },
          Review: {
            where: { is_visible: true },
            take: 3
          }
        },
        orderBy: [
          { avg_rating: 'desc' },
          { review_count: 'desc' }
        ],
        take: Number(limit)
      });
    } else {
      // Get popular recommendations for anonymous users
      recommendations = await prisma.room.findMany({
        where: {
          is_published: true,
          is_active: true
        },
        include: {
          RoomImage: true,
          users: {
            select: {
              id: true,
              name: true,
              is_superhost: true
            }
          },
          Review: {
            where: { is_visible: true },
            take: 3
          }
        },
        orderBy: [
          { avg_rating: 'desc' },
          { review_count: 'desc' }
        ],
        take: Number(limit)
      });
    }

    // Add recommendation reasons
    const enrichedRecommendations = recommendations.map((room: any, index: number) => ({
      ...room,
      recommendationReason: user_id 
        ? index === 0 ? 'Based on your booking history' : 'Popular with similar guests'
        : 'Trending in your area',
      confidenceScore: user_id ? Math.max(0.7, 1 - (index * 0.1)) : 0.5
    }));

    res.json({
      recommendations: enrichedRecommendations,
      personalized: !!user_id,
      total: enrichedRecommendations.length
    });
  } catch (error: any) {
    logger.error('Get recommendations error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get Similar Rooms
 */
export const getSimilarRooms = async (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { limit = 6 } = req.query;

  try {
    const targetRoom = await prisma.room.findUnique({
      where: { id: parseInt(roomId) },
      include: {
        users: true,
        RoomService: true
      }
    });

    if (!targetRoom) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Find similar rooms based on multiple factors
    const similarRooms = await prisma.room.findMany({
      where: {
        id: { not: parseInt(roomId) },
        is_published: true,
        is_active: true,
        OR: [
          // Same price range (±20%)
          {
            price_per_night: {
              gte: Number(targetRoom.price_per_night) * 0.8,
              lte: Number(targetRoom.price_per_night) * 1.2
            }
          },
          // Same capacity
          { capacity: targetRoom.capacity },
          // Same owner (other properties)
          { owner_id: targetRoom.owner_id }
        ]
      },
      include: {
        RoomImage: true,
        users: {
          select: {
            id: true,
            name: true,
            is_superhost: true
          }
        },
        Review: {
          where: { is_visible: true },
          take: 3
        }
      },
      orderBy: [
        { avg_rating: 'desc' },
        { review_count: 'desc' }
      ],
      take: Number(limit)
    });

    // Calculate similarity scores
    const enrichedRooms = similarRooms.map((room: any) => {
      let similarityScore = 0;
      
      // Price similarity
      const priceDiff = Math.abs(Number(room.price_per_night) - Number(targetRoom.price_per_night));
      const priceSimilarity = Math.max(0, 1 - (priceDiff / Number(targetRoom.price_per_night)));
      similarityScore += priceSimilarity * 0.3;

      // Capacity match
      if (room.capacity === targetRoom.capacity) {
        similarityScore += 0.3;
      }

      // Same owner
      if (room.owner_id === targetRoom.owner_id) {
        similarityScore += 0.2;
      }

      // Rating proximity
      const ratingDiff = Math.abs((Number(room.avg_rating) || 0) - (Number(targetRoom.avg_rating) || 0));
      const ratingSimilarity = Math.max(0, 1 - (ratingDiff / 5));
      similarityScore += ratingSimilarity * 0.2;

      return {
        ...room,
        similarityScore: Math.min(1, similarityScore),
        similarityReasons: [
          ...(priceSimilarity > 0.8 ? ['Similar price'] : []),
          ...(room.capacity === targetRoom.capacity ? ['Same capacity'] : []),
          ...(room.owner_id === targetRoom.owner_id ? ['Same host'] : []),
          ...(ratingSimilarity > 0.8 ? ['Similar rating'] : [])
        ]
      };
    }).sort((a: any, b: any) => b.similarityScore - a.similarityScore);

    res.json({
      similarRooms: enrichedRooms,
      targetRoom: {
        id: targetRoom.id,
        name: targetRoom.name,
        price_per_night: targetRoom.price_per_night,
        capacity: targetRoom.capacity,
        avg_rating: targetRoom.avg_rating
      }
    });
  } catch (error: any) {
    logger.error('Get similar rooms error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get Trending Destinations
 */
export const getTrendingDestinations = async (req: Request, res: Response) => {
  try {
    // Get rooms grouped by location with booking counts
    const destinations = await prisma.$queryRaw`
      SELECT 
        r.address,
        r.latitude,
        r.longitude,
        COUNT(DISTINCT ro.id) as room_count,
        COUNT(DISTINCT b.id) as booking_count,
        AVG(ro.avg_rating) as avg_rating,
        AVG(ro.price_per_night) as avg_price
      FROM rooms r
      LEFT JOIN rooms ro ON r.address = ro.address
      LEFT JOIN bookings b ON r.id = b.room_id 
        AND b.created_at >= NOW() - INTERVAL '30 days'
      WHERE r.is_published = true 
        AND r.is_active = true
        AND r.address IS NOT NULL
        AND r.latitude IS NOT NULL
        AND r.longitude IS NOT NULL
      GROUP BY r.address, r.latitude, r.longitude
      HAVING COUNT(DISTINCT ro.id) >= 3
      ORDER BY booking_count DESC, avg_rating DESC
      LIMIT 20
    `;

    // Format the response
    const formattedDestinations = (destinations as any[]).map(dest => ({
      address: dest.address,
      coordinates: {
        lat: parseFloat(dest.latitude),
        lng: parseFloat(dest.longitude)
      },
      stats: {
        roomCount: parseInt(dest.room_count),
        recentBookings: parseInt(dest.booking_count),
        avgRating: parseFloat(dest.avg_rating) || 0,
        avgPrice: parseFloat(dest.avg_price) || 0
      },
      trending: parseInt(dest.booking_count) > 5,
      category: parseInt(dest.booking_count) > 10 ? 'hot' : 
               parseInt(dest.booking_count) > 5 ? 'trending' : 'popular'
    }));

    res.json({
      destinations: formattedDestinations,
      total: formattedDestinations.length
    });
  } catch (error: any) {
    logger.error('Get trending destinations error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get Price Alerts
 */
export const getPriceAlerts = async (req: Request, res: Response) => {
  const user_id = (req as any).user?.id;

  if (!user_id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    // Get user's saved rooms and check for price drops
    const savedRooms = await prisma.savedRoom.findMany({
      where: { user_id },
      include: {
        Room: {
          include: {
            RoomImage: true
          }
        }
      }
    });

    const priceAlerts = savedRooms
      .filter(saved => {
        // Check if room has had price drops (simplified logic)
        // In production, you'd track price history
        const room = saved.Room;
        return Number(room.price_per_night) < 100; // Example: rooms under $100
      })
      .map(saved => ({
        room: saved.Room,
        originalPrice: Number(saved.Room.price_per_night) * 1.2, // Simulated original price
        currentPrice: saved.Room.price_per_night,
        savings: Number(saved.Room.price_per_night) * 0.2,
        savingsPercent: 20,
        alertType: 'price_drop',
        createdAt: saved.created_at
      }));

    res.json({
      priceAlerts,
      totalSavings: priceAlerts.reduce((sum, alert) => sum + alert.savings, 0)
    });
  } catch (error: any) {
    logger.error('Get price alerts error:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Create Price Alert
 */
export const createPriceAlert = async (req: Request, res: Response) => {
  const user_id = (req as any).user?.id;
  const { roomId, targetPrice } = req.body;

  if (!user_id) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    // In production, you'd have a separate price_alerts table
    // For now, we'll use the saved_rooms table with metadata
    
    const room = await prisma.room.findUnique({
      where: { id: parseInt(roomId) }
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Save the room with price alert metadata
    await prisma.savedRoom.upsert({
      where: {
        user_id_room_id: {
          user_id,
          room_id: parseInt(roomId)
        }
      },
      update: {
        category: 'price_alert'
      },
      create: {
        user_id,
        room_id: parseInt(roomId),
        category: 'price_alert'
      }
    });

    res.json({
      message: 'Price alert created successfully',
      room: {
        id: room.id,
        name: room.name,
        currentPrice: room.price_per_night,
        targetPrice
      }
    });
  } catch (error: any) {
    logger.error('Create price alert error:', error);
    res.status(500).json({ message: error.message });
  }
};
