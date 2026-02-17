import { Router } from 'express';
import { query, validationResult } from 'express-validator';
import { SearchService } from '../services/search.service.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';
import logger from '../utils/logger.js';

const router = Router();
const searchService = new SearchService();

// Rate limiting for search endpoints
const searchRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many search requests, please try again later.'
});

// Validation middleware
const handleValidationErrors = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

/**
 * @route GET /api/search/comprehensive
 * @desc Search both stays and services
 * @access Public
 */
router.get('/comprehensive',
  searchRateLimit,
  [
    query('location').optional().isString().trim(),
    query('latitude').optional().isFloat({ min: -90, max: 90 }),
    query('longitude').optional().isFloat({ min: -180, max: 180 }),
    query('radius').optional().isInt({ min: 1, max: 500 }),
    query('check_in').optional().isISO8601().toDate(),
    query('check_out').optional().isISO8601().toDate(),
    query('service_date').optional().isISO8601().toDate(),
    query('adults').optional().isInt({ min: 1, max: 20 }),
    query('children').optional().isInt({ min: 0, max: 20 }),
    query('infants').optional().isInt({ min: 0, max: 20 }),
    query('pets').optional().isBoolean(),
    query('min_price').optional().isInt({ min: 0 }),
    query('max_price').optional().isInt({ min: 0 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
    query('sort_by').optional().isIn(['price_low', 'price_high', 'rating', 'reviews', 'bookings', 'created_at']),
    query('order').optional().isIn(['asc', 'desc'])
  ],
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const filters = {
        location: req.query.location,
        latitude: req.query.latitude ? parseFloat(req.query.latitude) : undefined,
        longitude: req.query.longitude ? parseFloat(req.query.longitude) : undefined,
        radius: req.query.radius ? parseInt(req.query.radius) : undefined,
        check_in: req.query.check_in,
        check_out: req.query.check_out,
        service_date: req.query.service_date,
        adults: req.query.adults ? parseInt(req.query.adults) : undefined,
        children: req.query.children ? parseInt(req.query.children) : undefined,
        infants: req.query.infants ? parseInt(req.query.infants) : undefined,
        pets: req.query.pets === 'true',
        min_price: req.query.min_price ? parseInt(req.query.min_price) : undefined,
        max_price: req.query.max_price ? parseInt(req.query.max_price) : undefined,
        property_types: req.query.property_types ? req.query.property_types.split(',') : undefined,
        amenities: req.query.amenities ? req.query.amenities.split(',') : undefined,
        service_categories: req.query.service_categories ? req.query.service_categories.split(',') : undefined,
        instant_book: req.query.instant_book === 'true',
        self_check_in: req.query.self_check_in === 'true',
        is_eco: req.query.is_eco === 'true',
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sort_by: req.query.sort_by || 'created_at',
        order: req.query.order || 'desc'
      };

      const result = await searchService.comprehensiveSearch(filters);
      
      res.json({
        success: true,
        data: result,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total_stays: result.total_stays,
          total_services: result.total_services,
          total: result.total_stays + result.total_services
        }
      });
    } catch (error) {
      logger.error('Comprehensive search error', { error: (error as Error).message, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Search failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/search/stays
 * @desc Search only stays/properties
 * @access Public
 */
router.get('/stays',
  searchRateLimit,
  [
    query('location').optional().isString().trim(),
    query('latitude').optional().isFloat({ min: -90, max: 90 }),
    query('longitude').optional().isFloat({ min: -180, max: 180 }),
    query('radius').optional().isInt({ min: 1, max: 500 }),
    query('check_in').optional().isISO8601().toDate(),
    query('check_out').optional().isISO8601().toDate(),
    query('adults').optional().isInt({ min: 1, max: 20 }),
    query('children').optional().isInt({ min: 0, max: 20 }),
    query('infants').optional().isInt({ min: 0, max: 20 }),
    query('pets').optional().isBoolean(),
    query('min_price').optional().isInt({ min: 0 }),
    query('max_price').optional().isInt({ min: 0 }),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
    query('sort_by').optional().isIn(['price_low', 'price_high', 'rating', 'reviews', 'created_at']),
    query('order').optional().isIn(['asc', 'desc'])
  ],
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const filters = {
        location: req.query.location,
        latitude: req.query.latitude ? parseFloat(req.query.latitude) : undefined,
        longitude: req.query.longitude ? parseFloat(req.query.longitude) : undefined,
        radius: req.query.radius ? parseInt(req.query.radius) : undefined,
        check_in: req.query.check_in,
        check_out: req.query.check_out,
        adults: req.query.adults ? parseInt(req.query.adults) : undefined,
        children: req.query.children ? parseInt(req.query.children) : undefined,
        infants: req.query.infants ? parseInt(req.query.infants) : undefined,
        pets: req.query.pets === 'true',
        min_price: req.query.min_price ? parseInt(req.query.min_price) : undefined,
        max_price: req.query.max_price ? parseInt(req.query.max_price) : undefined,
        amenities: req.query.amenities ? req.query.amenities.split(',') : undefined,
        instant_book: req.query.instant_book === 'true',
        self_check_in: req.query.self_check_in === 'true',
        is_eco: req.query.is_eco === 'true',
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sort_by: req.query.sort_by || 'created_at',
        order: req.query.order || 'desc'
      };

      const result = await searchService.searchStays(filters);
      
      res.json({
        success: true,
        data: result.rooms,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: result.total,
          pages: Math.ceil(result.total / filters.limit)
        }
      });
    } catch (error) {
      logger.error('Stays search error', { error: (error as Error).message, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Search failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/search/services
 * @desc Search only services
 * @access Public
 */
router.get('/services',
  searchRateLimit,
  [
    query('location').optional().isString().trim(),
    query('service_date').optional().isISO8601().toDate(),
    query('min_price').optional().isInt({ min: 0 }),
    query('max_price').optional().isInt({ min: 0 }),
    query('service_categories').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
    query('sort_by').optional().isIn(['price_low', 'price_high', 'rating', 'reviews', 'bookings', 'created_at']),
    query('order').optional().isIn(['asc', 'desc'])
  ],
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const filters = {
        location: req.query.location,
        service_date: req.query.service_date,
        min_price: req.query.min_price ? parseInt(req.query.min_price) : undefined,
        max_price: req.query.max_price ? parseInt(req.query.max_price) : undefined,
        service_categories: req.query.service_categories ? req.query.service_categories.split(',') : undefined,
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sort_by: req.query.sort_by || 'created_at',
        order: req.query.order || 'desc'
      };

      const result = await searchService.searchServices(filters);
      
      res.json({
        success: true,
        data: result.services,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: result.total,
          pages: Math.ceil(result.total / filters.limit)
        }
      });
    } catch (error) {
      logger.error('Services search error', { error: (error as Error).message, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Search failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/search/suggestions
 * @desc Get search suggestions
 * @access Public
 */
router.get('/suggestions',
  searchRateLimit,
  [
    query('q').isString().trim().isLength({ min: 2, max: 100 }),
    query('type').optional().isIn(['stays', 'services', 'all'])
  ],
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const query = req.query.q;
      const type = req.query.type || 'all';

      const suggestions = await searchService.getSearchSuggestions(query, type);
      
      res.json({
        success: true,
        data: suggestions
      });
    } catch (error) {
      logger.error('Search suggestions error', { error: (error as Error).message, query: req.query });
      res.status(500).json({
        success: false,
        error: 'Suggestions failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/search/facets
 * @desc Get search facets and filters
 * @access Public
 */
router.get('/facets',
  searchRateLimit,
  async (req: any, res: any) => {
    try {
      const facets = await searchService.getSearchFacets();
      
      res.json({
        success: true,
        data: facets
      });
    } catch (error) {
      logger.error('Search facets error', { error: (error as Error).message });
      res.status(500).json({
        success: false,
        error: 'Facets failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/search/categories
 * @desc Get service categories
 * @access Public
 */
router.get('/categories',
  async (req: any, res: any) => {
    try {
      const categories = await searchService.getServiceCategories();
      
      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      logger.error('Categories error', { error: (error as Error).message });
      res.status(500).json({
        success: false,
        error: 'Categories failed',
        message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
      });
    }
  }
);

export default router;
