import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

class SearchService {
  /**
   * Get search outcome categories
   */
  async getOutcomes(): Promise<any[]> {
    try {
      // In the database, the table is OutcomeCategory (or similar)
      const { data, error } = await supabaseAdmin
        .from('OutcomeCategory')
        .select('*')
        .order('name');

      // If the table doesn't exist, we'll return a hardcoded fallback or fail gracefully
      if (error) {
        if (error.code === '42P01') { // relation does not exist
          logger.warn('OutcomeCategory table does not exist yet. Returning empty array.');
          return [];
        }
        throw error;
      }

      return data || [];
    } catch (err) {
      logger.error(`Get outcomes failed: ${err}`);
      throw err;
    }
  }
}

export default new SearchService();
