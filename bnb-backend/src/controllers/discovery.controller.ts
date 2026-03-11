/**
 * Enhanced Discovery Controller
 * Advanced search and discovery endpoints with AI-powered recommendations
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import logger from '../utils/logger.js';
import discoveryService from '../services/discovery.service.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { rateLimit } from 'express-rate-limit';

// Validation schemas
const DiscoveryFiltersSchema = z.object({
  // Location filters
  location: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radius: z.number().min(1).max(500).optional(),
  neighborhood: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  
  // Date filters
  checkIn: z.string().datetime().optional(),
  checkOut: z.string().datetime().optional(),
  flexibleDates: z.boolean().optional(),
  
  // Guest filters
  adults: z.number().min(1).max(20).optional(),
  children: z.number().min(0).max(20).optional(),
  infants: z.number().min(0).max(20).optional(),
  pets: z.boolean().optional(),
  
  // Property filters
  propertyTypes: z.array(z.string()).optional(),
  roomTypes: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  minBedrooms: z.number().min(0).optional(),
  minBathrooms: z.number().min(0).optional(),
  minBeds: z.number().min(0).optional(),
  
  // Price filters
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  currency: z.string().optional(),
  
  // Rating and reviews
  minRating: z.number().min(0).max(5).optional(),
  minReviews: z.number().min(0).optional(),
  
  // Features
  instantBook: z.boolean().optional(),
  selfCheckIn: z.boolean().optional(),
  freeCancellation: z.boolean().optional(),
  isEco: z.boolean().optional(),
  hasPool: z.boolean().optional(),
  hasWifi: z.boolean().optional(),
  hasParking: z.boolean().optional(),
  hasKitchen: z.boolean().optional(),
  
  // Host filters
  superhost: z.boolean().optional(),
  hostResponseTime: z.string().optional(),
  
  // Sorting and pagination
  sortBy: z.enum(['relevance', 'price_low', 'price_high', 'rating', 'reviews', 'distance', 'newest', 'popular']).optional(),
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(50).optional()
});

// Rate limiting for discovery endpoints
const discoveryRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many discovery requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Comprehensive property discovery with AI-powered recommendations
 */
export const discoverProperties = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const filters = DiscoveryFiltersSchema.parse(req.query);
    
    // Convert date strings to Date objects
    const processedFilters = {
      ...filters,
      checkIn: filters.checkIn ? new Date(filters.checkIn) : undefined,
      checkOut: filters.checkOut ? new Date(filters.checkOut) : undefined
    };
    
    logger.info('Property discovery request', { userId, filters: processedFilters });
    
    const results = await discoveryService.discoverProperties(processedFilters, userId);
    
    res.json({
      success: true,
      data: results,
      meta: {
        queryId: generateQueryId(),
        timestamp: new Date().toISOString(),
        processingTime: Date.now() - (req as any).startTime || 0
      }
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    logger.error('Property discovery failed', { error: (error as Error).message, query: req.query });
    res.status(500).json({
      success: false,
      error: 'Discovery failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * AI-powered property recommendations
 */
export const getPropertyRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { propertyId } = req.params;
    const { limit = 6 } = req.query;
    
    if (!propertyId || isNaN(Number(propertyId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid property ID is required'
      });
    }
    
    logger.info('Property recommendations request', { userId, propertyId });
    
    const recommendations = await discoveryService.getPropertyRecommendations(
      Number(propertyId),
      userId,
      Number(limit)
    );
    
    res.json({
      success: true,
      data: recommendations,
      meta: {
        propertyId: Number(propertyId),
        count: recommendations.length,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Property recommendations failed', { error: (error as Error).message, propertyId: req.params.propertyId });
    res.status(500).json({
      success: false,
      error: 'Recommendations failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Personalized search based on user preferences
 */
export const getPersonalizedSearch = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required for personalized search'
      });
    }
    
    const filters = DiscoveryFiltersSchema.parse(req.query);
    
    // Convert date strings to Date objects
    const processedFilters = {
      ...filters,
      checkIn: filters.checkIn ? new Date(filters.checkIn) : undefined,
      checkOut: filters.checkOut ? new Date(filters.checkOut) : undefined
    };
    
    logger.info('Personalized search request', { userId, filters: processedFilters });
    
    const results = await discoveryService.getPersonalizedSearch(userId, processedFilters);
    
    res.json({
      success: true,
      data: results,
      meta: {
        userId,
        personalized: true,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    logger.error('Personalized search failed', { error: (error as Error).message, userId: (req as any).user?.id });
    res.status(500).json({
      success: false,
      error: 'Personalized search failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Trending properties based on booking velocity and reviews
 */
export const getTrendingProperties = async (req: Request, res: Response) => {
  try {
    const { limit = 10, timeframe = 30 } = req.query;
    
    logger.info('Trending properties request', { limit, timeframe });
    
    const trending = await discoveryService.getTrendingProperties(
      Number(limit),
      Number(timeframe)
    );
    
    res.json({
      success: true,
      data: trending,
      meta: {
        count: trending.length,
        timeframe: Number(timeframe),
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Trending properties failed', { error: (error as Error).message });
    res.status(500).json({
      success: false,
      error: 'Trending properties failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Smart search suggestions with autocomplete
 */
export const getSmartSuggestions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { q: query } = req.query;
    
    if (!query || typeof query !== 'string' || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter is required and must be at least 2 characters'
      });
    }
    
    logger.info('Smart suggestions request', { userId, query });
    
    const suggestions = await discoveryService.getSmartSuggestions(query, userId);
    
    res.json({
      success: true,
      data: suggestions,
      meta: {
        query,
        count: suggestions.length,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Smart suggestions failed', { error: (error as Error).message, query: req.query.q });
    res.status(500).json({
      success: false,
      error: 'Suggestions failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Discover properties in a specific area
 */
export const discoverInArea = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { areaId } = req.params;
    const filters = DiscoveryFiltersSchema.parse(req.query);
    
    // Convert date strings to Date objects
    const processedFilters = {
      ...filters,
      checkIn: filters.checkIn ? new Date(filters.checkIn) : undefined,
      checkOut: filters.checkOut ? new Date(filters.checkOut) : undefined
    };
    
    logger.info('Area discovery request', { userId, areaId, filters: processedFilters });
    
    // For now, treat areaId as a location filter
    const areaFilters = {
      ...processedFilters,
      location: areaId
    };
    
    const results = await discoveryService.discoverProperties(areaFilters, userId);
    
    res.json({
      success: true,
      data: results,
      meta: {
        areaId,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    logger.error('Area discovery failed', { error: (error as Error).message, areaId: req.params.areaId });
    res.status(500).json({
      success: false,
      error: 'Area discovery failed',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Get popular destinations and areas
 */
export const getPopularDestinations = async (req: Request, res: Response) => {
  try {
    const { limit = 20 } = req.query;
    
    // This would typically fetch from a destinations table or analytics
    const popularDestinations = [
      {
        id: 'diani-beach',
        name: 'Diani Beach',
        description: 'Beautiful white sand beaches and crystal clear waters',
        image: 'https://example.com/diani-beach.jpg',
        propertyCount: 245,
        avgPrice: 150,
        coordinates: { lat: -4.2767, lng: 39.5926 }
      },
      {
        id: 'nairobi',
        name: 'Nairobi',
        description: 'Vibrant capital city with wildlife and culture',
        image: 'https://example.com/nairobi.jpg',
        propertyCount: 189,
        avgPrice: 85,
        coordinates: { lat: -1.2921, lng: 36.8219 }
      },
      {
        id: 'maasai-mara',
        name: 'Maasai Mara',
        description: 'World-famous wildlife reserve and safari destination',
        image: 'https://example.com/maasai-mara.jpg',
        propertyCount: 67,
        avgPrice: 220,
        coordinates: { lat: -1.5218, lng: 35.2628 }
      }
    ];
    
    res.json({
      success: true,
      data: popularDestinations.slice(0, Number(limit)),
      meta: {
        count: popularDestinations.length,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Popular destinations failed', { error: (error as Error).message });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popular destinations',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Get discovery insights and analytics
 */
export const getDiscoveryInsights = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    logger.info('Discovery insights request', { userId });
    
    // This would typically return analytics about search trends, popular areas, etc.
    const insights = {
      trendingSearches: [
        { query: 'beach villas', count: 1234, trend: 'up' },
        { query: 'safari lodges', count: 987, trend: 'up' },
        { query: 'city apartments', count: 876, trend: 'stable' }
      ],
      popularAmenities: [
        { amenity: 'WiFi', percentage: 98 },
        { amenity: 'Parking', percentage: 87 },
        { amenity: 'Pool', percentage: 76 },
        { amenity: 'Air Conditioning', percentage: 92 }
      ],
      priceInsights: {
        avgPricePerNight: 125,
        priceRange: { min: 25, max: 500 },
        popularPricePoints: [50, 75, 100, 150, 200]
      },
      seasonalTrends: {
        peakSeason: 'July - September',
        lowSeason: 'March - May',
        currentSeason: 'High demand period'
      }
    };
    
    res.json({
      success: true,
      data: insights,
      meta: {
        timestamp: new Date().toISOString(),
        refreshedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    logger.error('Discovery insights failed', { error: (error as Error).message });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch insights',
      message: process.env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error'
    });
  }
};

/**
 * Generate unique query ID for tracking
 */
function generateQueryId(): string {
  return `qry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Middleware to add start time to request for performance tracking
 */
export const addRequestTiming = (req: Request, res: Response, next: Function) => {
  (req as any).startTime = Date.now();
  next();
};

const discoveryController = {
  discoverProperties,
  getPropertyRecommendations,
  getPersonalizedSearch,
  getTrendingProperties,
  getSmartSuggestions,
  discoverInArea,
  getPopularDestinations,
  getDiscoveryInsights,
  addRequestTiming
};

export default discoveryController;
