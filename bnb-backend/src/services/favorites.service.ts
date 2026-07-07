import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

class FavoritesService {
  /**
   * Get user's favorites
   */
  async getFavorites(userId: string): Promise<any[]> {
    try {
      const { data, error } = await supabaseAdmin
        .from('SavedRoom')
        .select(`
          *,
          Room:room_id(
            id, title, description, price_per_night, currency, rating, review_count,
            location_name, city, is_eco, room_images(url, is_primary)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      // Format response to match frontend expectations
      // Frontend expects each item to have { type: 'room', item_id: id, item: Room }
      return (data || []).map((savedRoom: any) => ({
        id: savedRoom.id,
        user_id: savedRoom.user_id,
        type: 'room',
        item_id: savedRoom.room_id,
        item: savedRoom.Room,
        created_at: savedRoom.created_at,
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

      const { data, error } = await supabaseAdmin
        .from('SavedRoom')
        .insert({
          user_id: userId,
          room_id: itemId,
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return data;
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

      const { error } = await supabaseAdmin
        .from('SavedRoom')
        .delete()
        .match({ user_id: userId, room_id: itemId });

      if (error) {
        throw error;
      }
    } catch (err) {
      logger.error(`Remove favorite failed: ${err}`);
      throw err;
    }
  }
}

export default new FavoritesService();
