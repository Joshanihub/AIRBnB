import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

class FavoritesService {
  /**
   * Get user's favorites
   */
  async getFavorites(userId: string): Promise<any[]> {
    try {
      const savedRooms = await prisma.savedRoom.findMany({
        where: { userId },
        include: {
          room: {
            select: {
              id: true,
              title: true,
              description: true,
              pricePerNight: true,
              currency: true,
              avgRating: true,
              reviewCount: true,
              location: true,
              city: true,
              images: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      });

      // Format response to match frontend expectations
      return savedRooms.map((savedRoom: any) => ({
        id: savedRoom.id,
        user_id: savedRoom.user_id,
        type: 'room',
        item_id: savedRoom.room_id,
        item: {
          id: savedRoom.room.id,
          title: savedRoom.room.title,
          description: savedRoom.room.description,
          price_per_night: savedRoom.room.pricePerNight,
          currency: savedRoom.room.currency,
          rating: savedRoom.room.avgRating,
          review_count: savedRoom.room.reviewCount,
          location_name: savedRoom.room.location,
          city: savedRoom.room.city,
          room_images: savedRoom.room.images.map((url: string, idx: number) => ({
            url,
            is_primary: idx === 0,
          })),
        },
        created_at: savedRoom.created_at.toISOString(),
      }));
    } catch (err) {
      logger.error(`Get favorites failed: ${err}`);
      throw err;
    }
  }

  /**
   * Add to favorites
   */
  async addFavorite(userId: string, type: string, itemId: number): Promise<any> {
    try {
      if (type !== 'room') {
        throw new Error('Only room favorites are supported');
      }

      const savedRoom = await prisma.savedRoom.create({
        data: {
          userId,
          room_id: String(itemId),
        },
      });

      return savedRoom;
    } catch (err) {
      logger.error(`Add favorite failed: ${err}`);
      throw err;
    }
  }

  /**
   * Remove from favorites
   */
  async removeFavorite(userId: string, type: string, itemId: number): Promise<void> {
    try {
      if (type !== 'room') {
        throw new Error('Only room favorites are supported');
      }

      await prisma.savedRoom.deleteMany({
        where: {
          userId,
          room_id: String(itemId),
        },
      });
    } catch (err) {
      logger.error(`Remove favorite failed: ${err}`);
      throw err;
    }
  }
}

export default new FavoritesService();
