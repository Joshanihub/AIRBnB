import supabaseAdmin from '../config/supabase.js';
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
      const { data: bookings, error: bookingsError } = await supabaseAdmin
        .from('bookings')
        .select(`
          room_id,
          total_price,
          rooms:room_id(category, location, price_per_night)
        `)
        .eq('user_id', userId)
        .not('status', 'eq', 'cancelled')
        .order('created_at', { ascending: false })
        .limit(20);

      if (bookingsError) {
        logger.warn(`Could not fetch bookings for recommendations: ${bookingsError.message}`);
      }

      const pastRoomIds: Set<string> = new Set();
      const categoryCount: Record<string, number> = {};
      let totalSpend = 0;
      let spendCount = 0;
      const locationSet: Set<string> = new Set();

      for (const booking of bookings ?? []) {
        pastRoomIds.add(booking.room_id);
        const room = Array.isArray(booking.rooms) ? booking.rooms[0] : booking.rooms;
        if (room) {
          if (room.category) {
            categoryCount[room.category] = (categoryCount[room.category] || 0) + 1;
          }
          if (room.price_per_night) {
            totalSpend += room.price_per_night;
            spendCount++;
          }
          if (room.location) {
            // Extract first part of location (e.g., "Nairobi, Kenya" → "Nairobi")
            const city = room.location.split(',')[0].trim();
            locationSet.add(city);
          }
        }
      }

      const avgSpend = spendCount > 0 ? Math.round(totalSpend / spendCount) : null;
      const topCategories = Object.entries(categoryCount)
        .sort((a, b) => b[1] - a[1])
        .map(([cat]) => cat)
        .slice(0, 2);

      const hasHistory = pastRoomIds.size > 0;

      // --- 2. Query recommended rooms ---
      let query = supabaseAdmin
        .from('rooms')
        .select(`
          id, title, location, price_per_night, avg_rating, category,
          room_images(url, is_primary)
        `)
        .eq('is_published', true)
        .eq('is_active', true)
        .order('avg_rating', { ascending: false })
        .limit(limit * 2); // Fetch extra to filter already-booked ones

      if (topCategories.length > 0) {
        query = query.in('category', topCategories);
      }

      if (avgSpend) {
        // Show rooms within 40% of the user's average spend
        query = query
          .gte('price_per_night', Math.round(avgSpend * 0.6))
          .lte('price_per_night', Math.round(avgSpend * 1.4));
      }

      const { data: candidateRooms, error: roomsError } = await query;

      if (roomsError) {
        logger.error(`Error fetching candidate rooms: ${roomsError.message}`);
        throw new Error(roomsError.message);
      }

      // --- 3. Filter out already-booked rooms and format ---
      const filtered = (candidateRooms ?? [])
        .filter((room: any) => !pastRoomIds.has(room.id))
        .slice(0, limit);

      // If we got fewer results than needed, supplement with top-rated rooms
      if (filtered.length < limit) {
        const { data: topRated } = await supabaseAdmin
          .from('rooms')
          .select(`
            id, title, location, price_per_night, avg_rating, category,
            room_images(url, is_primary)
          `)
          .eq('is_published', true)
          .eq('is_active', true)
          .order('avg_rating', { ascending: false })
          .limit(limit * 2);

        const supplementIds = new Set(filtered.map((r: any) => r.id));
        const supplement = (topRated ?? [])
          .filter((r: any) => !pastRoomIds.has(r.id) && !supplementIds.has(r.id))
          .slice(0, limit - filtered.length);

        filtered.push(...supplement);
      }

      // --- 4. Shape results ---
      return filtered.map((room: any) => {
        const images = Array.isArray(room.room_images) ? room.room_images : [];
        const primaryImage = images.find((img: any) => img.is_primary)?.url
          || images[0]?.url
          || null;

        let reason = 'Highly rated by guests';
        if (hasHistory) {
          if (topCategories.includes(room.category)) {
            reason = `Matches your love of ${room.category} stays`;
          } else if (avgSpend && Math.abs(room.price_per_night - avgSpend) < avgSpend * 0.2) {
            reason = 'Fits your typical budget';
          } else {
            reason = 'Popular with guests like you';
          }
        }

        return {
          id: room.id,
          title: room.title,
          location: room.location,
          price_per_night: room.price_per_night,
          avg_rating: room.avg_rating ?? null,
          category: room.category ?? null,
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
