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
      'all',
      parseInt(limit as string) || 10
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

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await searchService.getCategories();

    res.json({
      success: true,
      data: categories
    });

  } catch (error: any) {
    logger.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get categories'
    });
  }
};

export const searchServices = async (req: Request, res: Response) => {
  try {
    const {
      query,
      service_categories,
      min_price,
      max_price,
      rating_min,
      instant_book,
      mobile_service,
      page = 1,
      limit = 12
    } = req.query;

    const filters = {
      query: query as string,
      category: 'SERVICE',
      serviceCategories: service_categories ? (service_categories as string).split(',') : undefined,
      minPrice: min_price ? parseInt(min_price as string) : undefined,
      maxPrice: max_price ? parseInt(max_price as string) : undefined,
      minRating: rating_min ? parseFloat(rating_min as string) : undefined,
      instantBook: instant_book ? instant_book === 'true' : undefined,
      mobileService: mobile_service ? mobile_service === 'true' : undefined,
      page: parseInt(page as string),
      limit: parseInt(limit as string)
    };

    const results = await searchService.searchServices(filters);

    res.json({
      success: true,
      data: results.services,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: results.total,
        totalPages: Math.ceil(results.total / filters.limit)
      }
    });

  } catch (error: any) {
    logger.error('Search services error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search services'
    });
  }
};

export const searchExperiences = async (req: Request, res: Response) => {
  try {
    const {
      query,
      category,
      min_price,
      max_price,
      rating_min,
      duration,
      page = 1,
      limit = 12
    } = req.query;

    const filters = {
      query: query as string,
      category: category as string,
      minPrice: min_price ? parseInt(min_price as string) : undefined,
      maxPrice: max_price ? parseInt(max_price as string) : undefined,
      minRating: rating_min ? parseFloat(rating_min as string) : undefined,
      duration: duration as string,
      page: parseInt(page as string),
      limit: parseInt(limit as string)
    };

    // For now, return experiences from rooms controller with EXPERIENCE category
    const results = await searchService.searchRooms({
      ...filters,
      category: 'EXPERIENCE'
    });

    res.json({
      success: true,
      experiences: results.data,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: results.pagination?.total || 0,
        totalPages: Math.ceil((results.pagination?.total || 0) / filters.limit)
      }
    });

  } catch (error: any) {
    logger.error('Search experiences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search experiences'
    });
  }
};
