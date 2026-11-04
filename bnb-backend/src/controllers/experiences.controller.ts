import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import ExperiencesService from '../services/ExperiencesService.js';

const experiencesService = new ExperiencesService();

/**
 * Get all active experiences with optional filters
 */
export const getExperiences = async (req: Request, res: Response) => {
  try {
    const { city, category, minPrice, maxPrice, limit = '50', offset = '0' } = req.query;

    const filters = {
      city: city as string | undefined,
      category: category as string | undefined,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
    };

    const pagination = {
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10),
    };

    const experiences = await experiencesService.getExperiences(filters, pagination);

    res.json({
      success: true,
      data: experiences,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
      },
    });
  } catch (error: any) {
    logger.error('Get experiences error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch experiences',
      code: 'FETCH_ERROR',
    });
  }
};

/**
 * Get single experience by ID
 */
export const getExperienceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Experience ID is required',
        code: 'MISSING_ID',
      });
    }

    const experience = await experiencesService.getExperienceById(id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found',
        code: 'NOT_FOUND',
      });
    }

    res.json({
      success: true,
      data: experience,
    });
  } catch (error: any) {
    logger.error('Get experience by ID error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch experience',
      code: 'FETCH_ERROR',
    });
  }
};

/**
 * Get featured experiences (limited to 8)
 */
export const getFeaturedExperiences = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 8;

    const experiences = await experiencesService.getFeaturedExperiences(limit);

    res.json({
      success: true,
      data: experiences,
    });
  } catch (error: any) {
    logger.error('Get featured experiences error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch featured experiences',
      code: 'FETCH_ERROR',
    });
  }
};
