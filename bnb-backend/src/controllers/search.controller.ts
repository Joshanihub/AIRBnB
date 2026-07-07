import { Response, NextFunction, Request } from 'express';
import searchService from '../services/search.service.js';
import logger from '../utils/logger.js';

/**
 * Get search outcomes
 * GET /api/v1/search/outcomes
 */
export const getOutcomes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const outcomes = await searchService.getOutcomes();
    
    res.status(200).json({
      success: true,
      data: outcomes,
    });
  } catch (err: any) {
    logger.error(`Get outcomes error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve outcomes', error: err.message });
  }
};
