/**
 * Enhanced Discovery Service
 * Advanced search and discovery with AI-powered recommendations,
 * personalized results, and intelligent filtering
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { cacheService } from './cache.service.js';
import { Prisma } from '@prisma/client';

interface DiscoveryFilters {
  // Location filters
  location?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  neighborhood?: string;
  city?: string;
  country?: string;
  
  // Date filters
  checkIn?: Date;
  checkOut?: Date;
  flexibleDates?: boolean;
  
  // Guest filters
  adults?: number;
  children?: number;
  infants?: number;
  pets?: boolean;
  
  // Property filters
  propertyTypes?: string[];
  roomTypes?: string[];
  amenities?: string[];
  minBedrooms?: number;
  minBathrooms?: number;
  minBeds?: number;
  
  // Price filters
  minPrice?: number;
  maxPrice?: number;
  currency?: string;
  
  // Rating and reviews
  minRating?: number;
  minReviews?: number;
  
  // Features
  instantBook?: boolean;
  selfCheckIn?: boolean;
  freeCancellation?: boolean;
  isEco?: boolean;
  hasPool?: boolean;
  hasWifi?: boolean;
  hasParking?: boolean;
  hasKitchen?: boolean;
  
  // Host filters
  superhost?: boolean;
  hostResponseTime?: string;
  
  // Sorting and pagination
  sortBy?: 'relevance' | 'price_low' | 'price_high' | 'rating' | 'reviews' | 'distance' | 'newest' | 'popular';
  page?: number;
  limit?: number;
}

interface DiscoveryResult {
  properties: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    applied: Partial<DiscoveryFilters>;
    available: {
      propertyTypes: any[];
      amenities: any[];
      priceRanges: any[];
      ratingRanges: any[];
    };
  };
  recommendations: {
    similarProperties: any[];
    trendingProperties: any[];
    personalizedProperties: any[];
  };
  insights: {
    searchQuery: string;
    resultCount: number;
    avgPrice: number;
    popularAmenities: string[];
    seasonalInfo?: string;
  };
}

export class DiscoveryService {
  /**
   * Comprehensive property discovery with AI-powered recommendations
   */
  async discoverProperties(filters: DiscoveryFilters, userId?: number): Promise<DiscoveryResult> {
    const cacheKey = this.generateCacheKey(filters, userId);
    const cached = await cacheService.get(cacheKey);
    
    if (cached) {
      logger.info('Discovery cache hit', { cacheKey });
      return JSON.parse(cached);
    }

    try {
      // Build search query
      const searchQuery = await this.buildSearchQuery(filters, userId);
      
      // Execute search with pagination
      const [properties, total] = await Promise.all([
        prisma.room.findMany(searchQuery),
        prisma.room.count({ where: searchQuery.where })
      ]);

      // Enrich results
      const enrichedProperties = await this.enrichProperties(properties, filters, userId);
      
      // Get recommendations
      const recommendations = await this.getRecommendations(enrichedProperties, filters, userId);
      
      // Get available filters
      const availableFilters = await this.getAvailableFilters(filters);
      
      // Generate insights
      const insights = await this.generateInsights(enrichedProperties, filters);

      const result: DiscoveryResult = {
        properties: enrichedProperties,
        pagination: {
          page: filters.page || 1,
          limit: filters.limit || 20,
          total,
          totalPages: Math.ceil(total / (filters.limit || 20))
        },
        filters: {
          applied: filters,
          available: availableFilters
        },
        recommendations,
        insights
      };

      // Cache results
      await cacheService.set(cacheKey, JSON.stringify(result), 300); // 5 minutes

      return result;
    } catch (error) {
      logger.error('Discovery search failed', { error: (error as Error).message, filters });
      throw error;
    }
  }

  /**
   * AI-powered property recommendations
   */
  async getPropertyRecommendations(propertyId: number, userId?: number, limit: number = 6): Promise<any[]> {
    try {
      // Get the reference property
      const referenceProperty = await prisma.room.findUnique({
        where: { id: propertyId },
        include: {
          users: { select: { id: true, name: true } },
          Review: { take: 5 },
          Booking: { take: 10 }
        }
      });

      if (!referenceProperty) {
        throw new Error('Property not found');
      }

      // Build similarity criteria
      const similarityCriteria = {
        category: referenceProperty.category,
        priceRange: {
          min: referenceProperty.price_per_night * 0.7,
          max: referenceProperty.price_per_night * 1.3
        },
        location: {
          latitude: referenceProperty.latitude || 0,
          longitude: referenceProperty.longitude || 0,
          radius: 50 // km
        },
        amenities: referenceProperty.experience_tags || [],
        minRating: Math.max(3, Number(referenceProperty.avg_rating || 0) - 1)
      };

      // Find similar properties
      const similarProperties = await prisma.room.findMany({
        where: {
          id: { not: propertyId },
          is_published: true,
          is_active: true,
          category: similarityCriteria.category,
          avg_rating: { gte: similarityCriteria.minRating },
          price_per_night: {
            gte: similarityCriteria.priceRange.min,
            lte: similarityCriteria.priceRange.max
          },
          latitude: {
            gte: (similarityCriteria.location.latitude || 0) - 0.5,
            lte: (similarityCriteria.location.latitude || 0) + 0.5
          },
          longitude: {
            gte: (similarityCriteria.location.longitude || 0) - 0.5,
            lte: (similarityCriteria.location.longitude || 0) + 0.5
          }
        },
        include: {
          users: { select: { id: true, name: true, is_superhost: true } },
          Review: { take: 3 },
          _count: { select: { Booking: true } }
        },
        orderBy: [
          { avg_rating: 'desc' as const },
          { created_at: 'desc' as const }
        ],
        take: limit * 2 // Get more to calculate similarity scores
      });

      // Calculate similarity scores
      const scoredProperties = similarProperties.map(property => ({
        ...property,
        similarityScore: this.calculateSimilarityScore(referenceProperty, property)
      }));

      // Sort by similarity and return top results
      return scoredProperties
        .sort((a, b) => b.similarityScore - a.similarityScore)
        .slice(0, limit)
        .map(property => this.formatPropertyResponse(property));

    } catch (error) {
      logger.error('Property recommendations failed', { error: (error as Error).message, propertyId });
      return [];
    }
  }

  /**
   * Personalized search based on user preferences and history
   */
  async getPersonalizedSearch(userId: number, filters?: Partial<DiscoveryFilters>): Promise<DiscoveryResult> {
    try {
      // Get user preferences and search history
      const userProfile = await this.getUserProfile(userId);
      
      // Enhance filters with user preferences
      const personalizedFilters = await this.enhanceFiltersWithPreferences(filters || {}, userProfile);
      
      // Get personalized discovery results
      const results = await this.discoverProperties(personalizedFilters, userId);
      
      // Boost properties that match user preferences
      results.properties = this.boostPersonalizedResults(results.properties, userProfile);
      
      return results;

    } catch (error) {
      logger.error('Personalized search failed', { error: (error as Error).message, userId });
      throw error;
    }
  }

  /**
   * Trending properties based on booking velocity and reviews
   */
  async getTrendingProperties(limit: number = 10, timeframe: number = 30): Promise<any[]> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - timeframe);

      const trendingProperties = await prisma.room.findMany({
        where: {
          is_published: true,
          is_active: true,
          Booking: {
            some: {
              created_at: { gte: cutoffDate }
            }
          }
        },
        include: {
          users: { select: { id: true, name: true, is_superhost: true } },
          Review: { take: 5 },
          _count: { 
            select: { 
              Booking: { 
                where: { created_at: { gte: cutoffDate } }
              } 
            } 
          }
        },
        orderBy: [
          { created_at: 'desc' as const },
          { avg_rating: 'desc' as const }
        ],
        take: limit
      });

      return trendingProperties.map(property => ({
        ...this.formatPropertyResponse(property),
        trendingScore: this.calculateTrendingScore(property, timeframe)
      }));

    } catch (error) {
      logger.error('Trending properties failed', { error: (error as Error).message });
      return [];
    }
  }

  /**
   * Smart search suggestions with autocomplete
   */
  async getSmartSuggestions(query: string, userId?: number): Promise<any[]> {
    try {
      const suggestions: any[] = [];
      const normalizedQuery = query.toLowerCase().trim();

      if (normalizedQuery.length < 2) {
        return suggestions;
      }

      // Location suggestions
      const locationSuggestions = await this.getLocationSuggestions(normalizedQuery);
      suggestions.push(...locationSuggestions.map(loc => ({
        type: 'location',
        text: loc.displayName,
        subtext: loc.description,
        data: loc
      })));

      // Property type suggestions
      const propertyTypeSuggestions = this.getPropertyTypeSuggestions(normalizedQuery);
      suggestions.push(...propertyTypeSuggestions);

      // Amenity suggestions
      const amenitySuggestions = this.getAmenitySuggestions(normalizedQuery);
      suggestions.push(...amenitySuggestions);

      // Recent searches (if user is logged in)
      if (userId) {
        const recentSearches = await this.getRecentSearches(userId, normalizedQuery);
        suggestions.push(...recentSearches);
      }

      return suggestions.slice(0, 10);

    } catch (error) {
      logger.error('Smart suggestions failed', { error: (error as Error).message, query });
      return [];
    }
  }

  /**
   * Advanced search with complex filters
   */
  private async buildSearchQuery(filters: DiscoveryFilters, userId?: number): Promise<any> {
    const where: any = {
      is_published: true,
      is_active: true
    };

    // Location filters
    if (filters.location) {
      where.OR = [
        { name: { contains: filters.location, mode: 'insensitive' } },
        { description: { contains: filters.location, mode: 'insensitive' } },
        { address: { contains: filters.location, mode: 'insensitive' } },
        { location: { contains: filters.location, mode: 'insensitive' } }
      ];
    }

    // Geographic radius search
    if (filters.latitude && filters.longitude && filters.radius) {
      const radiusInDegrees = filters.radius / 111; // Approximate conversion
      where.latitude = {
        gte: filters.latitude - radiusInDegrees,
        lte: filters.latitude + radiusInDegrees
      };
      where.longitude = {
        gte: filters.longitude - radiusInDegrees,
        lte: filters.longitude + radiusInDegrees
      };
    }

    // Date availability check
    if (filters.checkIn && filters.checkOut) {
      where.NOT = {
        Booking: {
          some: {
            status: { in: ['confirmed', 'checked_in'] },
            OR: [
              {
                check_in: { lte: filters.checkOut },
                check_out: { gte: filters.checkIn }
              }
            ]
          }
        }
      };
    }

    // Guest capacity
    if (filters.adults || filters.children || filters.infants) {
      const totalGuests = (filters.adults || 0) + (filters.children || 0) + (filters.infants || 0);
      where.max_guests = { gte: totalGuests };
    }

    // Property type filters
    if (filters.propertyTypes && filters.propertyTypes.length > 0) {
      where.category = { in: filters.propertyTypes };
    }

    // Amenity filters
    if (filters.amenities && filters.amenities.length > 0) {
      where.amenities = {
        hasEvery: filters.amenities
      };
    }

    // Room requirements
    if (filters.minBedrooms) where.bedrooms = { gte: filters.minBedrooms };
    if (filters.minBathrooms) where.bathrooms = { gte: filters.minBathrooms };
    if (filters.minBeds) where.beds = { gte: filters.minBeds };

    // Price filters
    if (filters.minPrice || filters.maxPrice) {
      where.price_per_night = {};
      if (filters.minPrice) where.price_per_night.gte = filters.minPrice;
      if (filters.maxPrice) where.price_per_night.lte = filters.maxPrice;
    }

    // Rating filters
    if (filters.minRating) where.avg_rating = { gte: filters.minRating };
    if (filters.minReviews) where.review_count = { gte: filters.minReviews };

    // Feature filters
    if (filters.instantBook) where.instant_book = true;
    if (filters.selfCheckIn) where.self_check_in = true;
    if (filters.freeCancellation) where.free_cancellation = true;
    if (filters.isEco) where.is_eco_friendly = true;
    if (filters.hasPool) where.has_pool = true;
    if (filters.hasWifi) where.has_wifi = true;
    if (filters.hasParking) where.has_parking = true;
    if (filters.hasKitchen) where.has_kitchen = true;

    // Host filters
    if (filters.superhost) {
      where.users = { is_superhost: true };
    }

    // Build ordering
    let orderBy: any[] = [];
    switch (filters.sortBy) {
      case 'price_low':
        orderBy.push({ price_per_night: 'asc' });
        break;
      case 'price_high':
        orderBy.push({ price_per_night: 'desc' });
        break;
      case 'rating':
        orderBy.push({ avg_rating: 'desc' });
        break;
      case 'reviews':
        orderBy.push({ review_count: 'desc' });
        break;
      case 'newest':
        orderBy.push({ created_at: 'desc' });
        break;
      case 'popular':
        orderBy.push({ _count: { Booking: 'desc' } });
        break;
      case 'distance':
        if (filters.latitude && filters.longitude) {
          // Distance ordering will be calculated in the application layer
          orderBy.push({ avg_rating: 'desc' });
        }
        break;
      default:
        orderBy.push({ avg_rating: 'desc' }, { _count: { Booking: 'desc' } });
    }

    return {
      where,
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            is_superhost: true,
            avg_response_time: true,
            profile_photo: true
          }
        },
        Review: {
          take: 5,
          orderBy: { created_at: 'desc' }
        },
        _count: {
          select: {
            Booking: true,
            Review: true
          }
        }
      },
      orderBy,
      skip: ((filters.page || 1) - 1) * (filters.limit || 20),
      take: filters.limit || 20
    };
  }

  /**
   * Enrich properties with additional data
   */
  private async enrichProperties(properties: any[], filters: DiscoveryFilters, userId?: number): Promise<any[]> {
    const enriched = await Promise.all(
      properties.map(async (property) => {
        // Calculate distance if coordinates provided
        let distance = null;
        if (filters.latitude && filters.longitude && property.latitude && property.longitude) {
          distance = this.calculateDistance(
            filters.latitude,
            filters.longitude,
            property.latitude,
            property.longitude
          );
        }

        // Check if property is saved by user
        let isSaved = false;
        if (userId) {
          // For now, placeholder until favorites table is implemented
          isSaved = false;
        }

        // Get availability for dates
        let isAvailable = true;
        if (filters.checkIn && filters.checkOut) {
          const conflictingBooking = await prisma.booking.findFirst({
            where: {
              room_id: property.id,
              status: { in: ['confirmed', 'checked_in'] },
              OR: [
                {
                  check_in: { lte: filters.checkOut },
                  check_out: { gte: filters.checkIn }
                }
              ]
            }
          });
          isAvailable = !conflictingBooking;
        }

        return {
          ...this.formatPropertyResponse(property),
          distance,
          isSaved,
          isAvailable,
          relevanceScore: this.calculateRelevanceScore(property, filters)
        };
      })
    );

    // Sort by relevance if needed
    if (filters.sortBy === 'relevance') {
      enriched.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }

    return enriched;
  }

  /**
   * Format property for API response
   */
  private formatPropertyResponse(property: any): any {
    return {
      id: property.id,
      name: property.name,
      description: property.description,
      category: property.category,
      address: property.address,
      location: property.location,
      latitude: property.latitude,
      longitude: property.longitude,
      price_per_night: property.price_per_night,
      currency: property.currency || 'USD',
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      beds: property.beds,
      max_guests: property.max_guests,
      amenities: property.amenities || [],
      avg_rating: property.avg_rating || 0,
      review_count: property._count?.Review || 0,
      instant_book: property.instant_book || false,
      self_check_in: property.self_check_in || false,
      free_cancellation: property.free_cancellation || false,
      is_eco_friendly: property.is_eco_friendly || false,
      has_pool: property.has_pool || false,
      has_wifi: property.has_wifi || false,
      has_parking: property.has_parking || false,
      has_kitchen: property.has_kitchen || false,
      photos: property.photos || [],
      host: property.users,
      booking_count: property._count?.Booking || 0,
      created_at: property.created_at,
      updated_at: property.updated_at
    };
  }

  /**
   * Calculate similarity score between properties
   */
  private calculateSimilarityScore(property1: any, property2: any): number {
    let score = 0;
    
    // Category match
    if (property1.category === property2.category) score += 30;
    
    // Price similarity
    const priceDiff = Math.abs(property1.price_per_night - property2.price_per_night);
    const priceSimilarity = Math.max(0, 20 - (priceDiff / property1.price_per_night) * 20);
    score += priceSimilarity;
    
    // Amenity overlap
    const amenities1 = new Set(property1.amenities || []);
    const amenities2 = new Set(property2.amenities || []);
    const amenityOverlap = [...amenities1].filter(a => amenities2.has(a)).length;
    score += (amenityOverlap / Math.max(amenities1.size, amenities2.size)) * 25;
    
    // Rating similarity
    const ratingDiff = Math.abs((property1.avg_rating || 0) - (property2.avg_rating || 0));
    score += Math.max(0, 15 - ratingDiff * 3);
    
    // Location proximity (rough approximation)
    if (property1.latitude && property1.longitude && property2.latitude && property2.longitude) {
      const distance = this.calculateDistance(
        property1.latitude, property1.longitude,
        property2.latitude, property2.longitude
      );
      score += Math.max(0, 10 - distance);
    }
    
    return score;
  }

  /**
   * Calculate trending score based on recent activity
   */
  private calculateTrendingScore(property: any, timeframe: number): number {
    const recentBookings = property._count?.Booking || 0;
    const rating = property.avg_rating || 0;
    const reviewCount = property._count?.Review || 0;
    
    // Weight recent bookings heavily
    const bookingScore = recentBookings * 10;
    
    // Factor in rating
    const ratingScore = rating * 5;
    
    // Factor in review count
    const reviewScore = Math.min(reviewCount, 20);
    
    return bookingScore + ratingScore + reviewScore;
  }

  /**
   * Calculate relevance score for search results
   */
  private calculateRelevanceScore(property: any, filters: DiscoveryFilters): number {
    let score = 0;
    
    // Base score from rating
    score += (property.avg_rating || 0) * 10;
    
    // Boost for exact location matches
    if (filters.location && (
      property.name?.toLowerCase().includes(filters.location.toLowerCase()) ||
      property.address?.toLowerCase().includes(filters.location.toLowerCase())
    )) {
      score += 50;
    }
    
    // Boost for amenity matches
    if (filters.amenities && filters.amenities.length > 0) {
      const propertyAmenities = property.amenities || [];
      const matchedAmenities = filters.amenities.filter(a => propertyAmenities.includes(a));
      score += matchedAmenities.length * 5;
    }
    
    // Boost for exact feature matches
    if (filters.instantBook && property.instant_book) score += 20;
    if (filters.superhost && property.users?.is_superhost) score += 15;
    
    return score;
  }

  /**
   * Calculate distance between two points
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Generate cache key for search results
   */
  private generateCacheKey(filters: DiscoveryFilters, userId?: number): string {
    const keyData = {
      ...filters,
      userId: userId || 'anonymous'
    };
    return `discovery:${JSON.stringify(keyData)}`;
  }

  /**
   * Get user profile for personalization
   */
  private async getUserProfile(userId: number): Promise<any> {
    // Implementation would fetch user preferences, search history, bookings, etc.
    return {
      preferredPropertyTypes: [],
      preferredAmenities: [],
      priceRange: { min: 0, max: 1000 },
      recentSearches: [],
      savedProperties: []
    };
  }

  /**
   * Enhance filters with user preferences
   */
  private async enhanceFiltersWithPreferences(filters: DiscoveryFilters, userProfile: any): Promise<DiscoveryFilters> {
    // Implementation would enhance filters based on user profile
    return filters;
  }

  /**
   * Boost personalized results
   */
  private boostPersonalizedResults(properties: any[], userProfile: any): any[] {
    // Implementation would boost properties matching user preferences
    return properties;
  }

  /**
   * Get recommendations for properties
   */
  private async getRecommendations(properties: any[], filters: DiscoveryFilters, userId?: number): Promise<any> {
    return {
      similarProperties: [],
      trendingProperties: await this.getTrendingProperties(3),
      personalizedProperties: []
    };
  }

  /**
   * Get available filters for the current search
   */
  private async getAvailableFilters(filters: DiscoveryFilters): Promise<any> {
    // Implementation would return available filter options
    return {
      propertyTypes: [],
      amenities: [],
      priceRanges: [],
      ratingRanges: []
    };
  }

  /**
   * Generate search insights
   */
  private async generateInsights(properties: any[], filters: DiscoveryFilters): Promise<any> {
    const avgPrice = properties.reduce((sum, p) => sum + (p.price_per_night || 0), 0) / properties.length;
    
    return {
      searchQuery: filters.location || 'All properties',
      resultCount: properties.length,
      avgPrice: Math.round(avgPrice),
      popularAmenities: [],
      seasonalInfo: null
    };
  }

  /**
   * Get location suggestions
   */
  private async getLocationSuggestions(query: string): Promise<any[]> {
    // Implementation would return location suggestions based on query
    return [];
  }

  /**
   * Get property type suggestions
   */
  private getPropertyTypeSuggestions(query: string): any[] {
    const propertyTypes = ['Villa', 'Apartment', 'House', 'Guesthouse', 'Hotel', 'Resort'];
    return propertyTypes
      .filter(type => type.toLowerCase().includes(query))
      .map(type => ({
        type: 'property_type',
        text: type,
        subtext: `Find ${type.toLowerCase()} properties`
      }));
  }

  /**
   * Get amenity suggestions
   */
  private getAmenitySuggestions(query: string): any[] {
    const amenities = ['WiFi', 'Pool', 'Parking', 'Kitchen', 'Air Conditioning', 'Gym', 'Beach Access'];
    return amenities
      .filter(amenity => amenity.toLowerCase().includes(query))
      .map(amenity => ({
        type: 'amenity',
        text: amenity,
        subtext: `Properties with ${amenity.toLowerCase()}`
      }));
  }

  /**
   * Get recent searches for user
   */
  private async getRecentSearches(userId: number, query: string): Promise<any[]> {
    // Implementation would return recent searches matching the query
    return [];
  }
}

const discoveryService = new DiscoveryService();
export default discoveryService;
