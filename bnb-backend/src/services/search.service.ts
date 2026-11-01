import logger from '../utils/logger.js';

class SearchService {
  /**
   * Get search outcome categories
   * TODO: Add OutcomeCategory table to schema if needed
   */
  async getOutcomes(): Promise<any[]> {
    try {
      // OutcomeCategory table doesn't exist in current schema
      // Return empty array for now
      logger.debug('getOutcomes called - returning empty array (table not implemented)');
      return [];
    } catch (err) {
      logger.error(`Get outcomes failed: ${err}`);
      throw err;
    }
  }
}

export default new SearchService();
