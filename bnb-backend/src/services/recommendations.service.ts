import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

export interface RecommendedRoom {
  id: string;
  title: string;
  location: string;
  price_per_night: number;
  avg_rating: number | null;
  category: string | null;
  primary_image_url: string | null;
  reason: string;
}

class RecommendationsService {
  /**
   * Get personalised room recommendations for a user based on their booking history.
   * Strategy:
   *  1. Pull the user's past bookings and derive preference signals (categories, avg spend, locations).
   *  2. Query available rooms that match those signals, excluding already-booked rooms.
   *  3. Fall back to highly-rated rooms if no booking history exists.
   */
  async getRecommendedRooms(userId: string, limit: number = 6): Promise<RecommendedRoom[]> {
    try {
      // --- 1. Fetch user booking history ---
      const bookings = await prisma.bookings.findMany({
        where: {
          guest_id: userId,
          status: { not: 'CANCELLED' },
        },
        include: {
          rooms: {
            select: {
              category: true,
              location: true,
              price_per_night: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        take: 20,
      });

      const pastRoomIds: Set<string> = new Set();
      const categoryCount: Record<string, number> = {};
      let totalSpend = 0;
      let spendCount = 0;
      const locationSet: Set<string> = new Set();

      for (const booking of bookings) {
        pastRoomIds.add(booking.room_id);
        const room = booking.rooms;

        if (room.category) {
          categoryCount[room.category] = (categoryCount[room.category] || 0) + 1;
        }
        if (room.price_per_night) {
          totalSpend += Number(room.price_per_night);
          spendCount++;
        }
        if (room.location) {
          const city = room.location.split(',')[0].trim();
          locationSet.add(city);
        }
      }

      const avgSpend = spendCount > 0 ? Math.round(totalSpend / spendCount) : null;
      const topCategories = Object.entries(categoryCount)
        .sort((a, b) => b[1] - a[1])
        .map(([cat]) => cat)
        .slice(0, 2);

      const hasHistory = pastRoomIds.size > 0;

      // --- 2. Query recommended rooms ---
      const where: any = {
        status: 'PUBLISHED',
        is_active: true,
      };

      if (topCategories.length > 0) {
        where.category = { in: topCategories };
      }

      if (avgSpend) {
        where.price_per_night = {
          gte: Math.round(avgSpend * 0.6),
          lte: Math.round(avgSpend * 1.4),
        };
      }

      const candidateRooms = await prisma.rooms.findMany({
        where,
        select: {
          id: true,
          title: true,
          location: true,
          price_per_night: true,
          avg_rating: true,
          category: true,
          images: true,
        },
        orderBy: { avg_rating: 'desc' },
        take: limit * 2,
      });

      // --- 3. Filter out already-booked rooms ---
      let filtered = candidateRooms
        .filter(room => !pastRoomIds.has(room.id))
        .slice(0, limit);

      // If we got fewer results than needed, supplement with top-rated rooms
      if (filtered.length < limit) {
        const topRated = await prisma.rooms.findMany({
          where: {
            status: 'PUBLISHED',
            is_active: true,
            id: { notIn: Array.from(pastRoomIds) },
          },
          select: {
            id: true,
            title: true,
            location: true,
            price_per_night: true,
            avg_rating: true,
            category: true,
            images: true,
          },
          orderBy: { avg_rating: 'desc' },
          take: limit * 2,
        });

        const supplementIds = new Set(filtered.map(r => r.id));
        const supplement = topRated
          .filter(r => !supplementIds.has(r.id))
          .slice(0, limit - filtered.length);

        filtered = [...filtered, ...supplement];
      }

      // --- 4. Shape results ---
      return filtered.map((room: any) => {
        const images = room.images || [];
        const primaryImage = images[0] || null;

        let reason = 'Highly rated by guests';
        if (hasHistory) {
          if (topCategories.includes(room.category || '')) {
            reason = `Matches your love of ${room.category} stays`;
          } else if (avgSpend && Math.abs(Number(room.price_per_night) - avgSpend) < avgSpend * 0.2) {
            reason = 'Fits your typical budget';
          } else {
            reason = 'Popular with guests like you';
          }
        }

        return {
          id: room.id,
          title: room.title || '',
          location: room.location || '',
          price_per_night: Number(room.price_per_night),
          avg_rating: room.avg_rating ? Number(room.avg_rating) : null,
          category: room.category,
          primary_image_url: primaryImage,
          reason,
        };
      });
    } catch (error) {
      logger.error(`Exception in getRecommendedRooms: ${error}`);
      throw error;
    }
  }
}

export const recommendationsService = new RecommendationsService();
