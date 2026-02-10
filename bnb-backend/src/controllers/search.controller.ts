import { Request, Response } from 'express';
import { SearchService } from '../services/search.service.js';
import logger from '../utils/logger.js';

const searchService = new SearchService();

export const searchRooms = async (req: Request, res: Response) => {
  try {
    const {
      query,
      category,
      min_price,
      max_price,
      latitude,
      longitude,
      radius,
      check_in,
      check_out,
      guests,
      amenities,
      rating,
      sort_by,
      page = 1,
      limit = 20
    } = req.query;

    const filters = {
      query: query as string,
      category: category as string,
      minPrice: min_price ? parseInt(min_price as string) : undefined,
      maxPrice: max_price ? parseInt(max_price as string) : undefined,
      latitude: latitude ? parseFloat(latitude as string) : undefined,
      longitude: longitude ? parseFloat(longitude as string) : undefined,
      radius: radius ? parseFloat(radius as string) : 10, // default 10km
      checkIn: check_in ? new Date(check_in as string) : undefined,
      checkOut: check_out ? new Date(check_out as string) : undefined,
      guests: guests ? parseInt(guests as string) : undefined,
      amenities: amenities ? (amenities as string).split(',') : undefined,
      minRating: rating ? parseFloat(rating as string) : undefined,
      sortBy: sort_by as string || 'relevance',
      page: parseInt(page as string),
      limit: parseInt(limit as string)
    };

    const results = await searchService.searchRooms(filters);

    res.json({
      success: true,
      data: results.data,
      pagination: results.pagination,
      filters: results.appliedFilters
    });

  } catch (error: any) {
    logger.error('Search rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed',
      error: error.message
    });
  }
};

export const getSearchSuggestions = async (req: Request, res: Response) => {
  try {
    const { query, limit = 5 } = req.query;

    if (!query || (query as string).length < 2) {
      return res.json({
        success: true,
        suggestions: []
      });
    }

    const suggestions = await searchService.getSearchSuggestions(
      query as string,
      parseInt(limit as string)
    );

    res.json({
      success: true,
      suggestions
    });

  } catch (error: any) {
    logger.error('Get search suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get suggestions'
    });
  }
};

export const getPopularDestinations = async (req: Request, res: Response) => {
  try {
    const destinations = await searchService.getPopularDestinations();

    res.json({
      success: true,
      destinations
    });

  } catch (error: any) {
    logger.error('Get popular destinations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get popular destinations'
    });
  }
};

export const getOutcomes = async (req: Request, res: Response) => {
  try {
    const outcomes = await searchService.getOutcomes();

    res.json(outcomes);

  } catch (error: any) {
    logger.error('Get outcomes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get outcomes'
    });
  }
};
