import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

class FavoritesService {
  /**
   * Get user's favorites
   */
  async getFavorites(userId: string): Promise<any[]> {
    try {
      const savedRooms = await prisma.saved_rooms.findMany({
        where: { user_id: userId },
        include: {
          rooms: {
            select: {
              id: true,
              title: true,
              description: true,
              price_per_night: true,
              currency: true,
              avg_rating: true,
              review_count: true,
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
          id: savedRoom.rooms.id,
          title: savedRoom.rooms.title,
          description: savedRoom.rooms.description,
          price_per_night: savedRoom.rooms.price_per_night,
          currency: savedRoom.rooms.currency,
          rating: savedRoom.rooms.avg_rating,
          review_count: savedRoom.rooms.review_count,
          location_name: savedRoom.rooms.location,
          city: savedRoom.rooms.city,
          room_images: savedRoom.rooms.images.map((url: string, idx: number) => ({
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

      const savedRoom = await prisma.saved_rooms.create({
        data: {
          id: crypto.randomUUID(),
          user_id: userId,
          room_id: String(itemId),
          created_at: new Date(),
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

      await prisma.saved_rooms.deleteMany({
        where: {
          user_id: userId,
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
