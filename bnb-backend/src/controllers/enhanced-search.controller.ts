import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import { Prisma } from '@prisma/client';

interface SearchParams {
  location?: string;
  check_in?: string;
  check_out?: string;
  guests?: number;
  amenities?: string[];
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  room_type?: 'entire' | 'private' | 'shared';
  instant_book?: boolean;
  page?: number;
  limit?: number;
  sort_by?: 'rating' | 'price' | 'distance' | 'featured';
  latitude?: number;
  longitude?: number;
  radius_km?: number;
}

export const exploreSearch = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { latitude, longitude } = req.query;
    
    // Get featured stays with fair rotation
    const featuredStays = await getFeaturedStays(6, userId);
    
    // Get featured experiences (placeholder for now)
    const featuredExperiences: any[] = [];
    
    // Get popular amenities
    const popularAmenities = await getPopularAmenities();
    
    // Get trending locations
    const trendingLocations = await getTrendingLocations();
    
    // Get categories
    const categories = await getSearchCategories();
    
    res.json({
      featured_stays: featuredStays,
      featured_experiences: featuredExperiences,
      popular_amenities: popularAmenities,
      trending_locations: trendingLocations,
      categories
    });
    
  } catch (error: any) {
    logger.error('Explore Search Error: ' + error.message);
    res.status(500).json({ message: "Failed to load explore data." });
  }
};

export const searchStays = async (req: Request, res: Response) => {
  try {
    const params = parseSearchParams(req.query);
    const userId = (req as any).user?.id;
    
    // Build search query
    const searchQuery = buildStaySearchQuery(params, userId);
    
    // Execute search with pagination
    const [stays, total] = await Promise.all([
      prisma.room.findMany(searchQuery),
      prisma.room.count({ where: searchQuery.where })
    ]);
    
    // Apply distance calculation if coordinates provided
    if (params.latitude && params.longitude) {
      await enrichWithDistance(stays, params.latitude, params.longitude);
    }
    
    // Get suggested locations if no results
    let suggestedLocations: any[] = [];
    if (stays.length === 0 && params.location) {
      suggestedLocations = await getSuggestedLocations(params.location);
    }
    
    res.json({
      stays: stays.map(stay => formatStayResponse(stay)),
      data: stays.map(stay => formatStayResponse(stay)), // Add data field for compatibility
      total,
      page: params.page || 1,
      limit: params.limit || 20,
      filters_applied: getAppliedFilters(params),
      suggested_locations: suggestedLocations
    });
    
  } catch (error: any) {
    logger.error('Search Stays Error: ' + error.message);
    res.status(500).json({ message: "Failed to search stays." });
  }
};

export const searchExperiences = async (req: Request, res: Response) => {
  try {
    const params = parseSearchParams(req.query);
    
    // Placeholder for experience search
    res.json({
      experiences: [],
      total: 0,
      page: params.page || 1,
      limit: params.limit || 20,
      filters_applied: getAppliedFilters(params)
    });
    
  } catch (error: any) {
    logger.error('Search Experiences Error: ' + error.message);
    res.status(500).json({ message: "Failed to search experiences." });
  }
};

export const getNearbyContent = async (req: Request, res: Response) => {
  const { latitude, longitude, radius_km = 50, type = 'both', limit = 10 } = req.query;
  
  try {
    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);
    const radius = parseFloat(radius_km as string);
    const limitNum = parseInt(limit as string);
    
    // Get nearby stays
    const nearbyStays = type === 'experience' ? [] : await getNearbyStays(lat, lng, radius, limitNum);
    
    // Get nearby experiences (placeholder)
    const nearbyExperiences = type === 'stay' ? [] : [];
    
    // Get user location info
    const locationInfo = await reverseGeocode(lat, lng);
    
    // Calculate distance matrix
    const distanceMatrix = calculateDistanceMatrix(
      [...nearbyStays, ...nearbyExperiences],
      lat,
      lng
    );
    
    res.json({
      stays: nearbyStays,
      experiences: nearbyExperiences,
      user_location: locationInfo,
      distance_matrix: distanceMatrix
    });
    
  } catch (error: any) {
    logger.error('Get Nearby Content Error: ' + error.message);
    res.status(500).json({ message: "Failed to get nearby content." });
  }
};

export const getPopularLocations = async (req: Request, res: Response) => {
  try {
    const locations = await prisma.$queryRaw`
      SELECT 
        DISTINCT LOWER(TRIM(SPLIT_PART(address, ',', 2))) as location_name,
        COUNT(*) as stay_count,
        AVG(price_per_night) as avg_price,
        AVG(avg_rating) as avg_rating
      FROM rooms 
      WHERE is_published = true AND address IS NOT NULL
      GROUP BY location_name
      HAVING COUNT(*) >= 3
      ORDER BY stay_count DESC, avg_rating DESC
      LIMIT 20
    `;
    
    const popularLocations = (locations as any[]).map((loc, index) => ({
      id: index + 1,
      name: loc.location_name,
      country: 'Unknown', // Would need better address parsing
      image_url: `/images/locations/${loc.location_name.toLowerCase().replace(/\s+/g, '-')}.jpg`,
      stay_count: parseInt(loc.stay_count),
      avg_price: Math.round(parseFloat(loc.avg_price)),
      trending_score: calculateTrendingScore(loc.stay_count, loc.avg_rating),
      popular_amenities: [] // Would need additional query
    }));
    
    res.json(popularLocations);
    
  } catch (error: any) {
    logger.error('Get Popular Locations Error: ' + error.message);
    res.status(500).json({ message: "Failed to get popular locations." });
  }
};

// Helper functions

function parseSearchParams(query: any): SearchParams {
  return {
    location: query.location as string,
    check_in: query.check_in as string,
    check_out: query.check_out as string,
    guests: query.guests ? parseInt(query.guests) : undefined,
    amenities: query.amenities ? (query.amenities as string).split(',') : undefined,
    price_min: query.price_min ? parseInt(query.price_min) : undefined,
    price_max: query.price_max ? parseInt(query.price_max) : undefined,
    rating_min: query.rating_min ? parseInt(query.rating_min) : undefined,
    room_type: query.room_type as any,
    instant_book: query.instant_book === 'true',
    page: query.page ? parseInt(query.page) : 1,
    limit: query.limit ? parseInt(query.limit) : 20,
    sort_by: query.sort_by as any,
    latitude: query.latitude ? parseFloat(query.latitude) : undefined,
    longitude: query.longitude ? parseFloat(query.longitude) : undefined,
    radius_km: query.radius_km ? parseFloat(query.radius_km) : undefined
  };
}

function buildStaySearchQuery(params: SearchParams, userId?: number) {
  const where: any = {
    is_published: true,
    is_active: true
  };
  
  // Location filter
  if (params.location) {
    where.OR = [
      { address: { contains: params.location, mode: 'insensitive' } },
      { city: { contains: params.location, mode: 'insensitive' } },
      { country: { contains: params.location, mode: 'insensitive' } }
    ];
  }
  
  // Capacity filter
  if (params.guests) {
    where.capacity = { gte: params.guests };
  }
  
  // Price filter
  if (params.price_min || params.price_max) {
    where.price_per_night = {};
    if (params.price_min) where.price_per_night.gte = params.price_min;
    if (params.price_max) where.price_per_night.lte = params.price_max;
  }
  
  // Rating filter
  if (params.rating_min) {
    where.avg_rating = { gte: params.rating_min };
  }
  
  // Availability filter for dates
  if (params.check_in && params.check_out) {
    where.NOT = {
      Booking: {
        some: {
          OR: [
            {
              AND: [
                { check_in: { lte: params.check_in } },
                { check_out: { gt: params.check_in } }
              ]
            },
            {
              AND: [
                { check_in: { lt: params.check_out } },
                { check_out: { gte: params.check_out } }
              ]
            },
            {
              AND: [
                { check_in: { gte: params.check_in } },
                { check_out: { lte: params.check_out } }
              ]
            }
          ],
          status: { in: ['confirmed', 'checked_in'] }
        }
      }
    };
  }
  
  // Amenities filter
  if (params.amenities && params.amenities.length > 0) {
    where.RoomService = {
      some: {
        RoomAmenity: {
          name: { in: params.amenities }
        }
      }
    };
  }
  
  // Sorting
  let orderBy: any = { created_at: 'desc' };
  switch (params.sort_by) {
    case 'rating':
      orderBy = { avg_rating: 'desc' };
      break;
    case 'price':
      orderBy = { price_per_night: 'asc' };
      break;
    case 'featured':
      orderBy = [{ is_spotlight: 'desc' }, { avg_rating: 'desc' }];
      break;
  }
  
  const skip = ((params.page || 1) - 1) * (params.limit || 20);
  const take = params.limit || 20;
  
  return {
    where,
    include: {
      users: {
        select: { id: true, name: true, is_superhost: true, trust_score: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      },
      RoomService: {
        include: { RoomAmenity: true }
      },
      _count: {
        select: { Booking: true, Review: true }
      }
    },
    orderBy,
    skip,
    take
  };
}

async function getFeaturedStays(limit: number, userId?: number) {
  const stays = await prisma.room.findMany({
    where: { is_published: true, is_active: true },
    include: {
      users: {
        select: { id: true, name: true, is_superhost: true, trust_score: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      },
      _count: {
        select: { Booking: true, Review: true }
      }
    },
    take: limit * 2, // Get more for rotation
    orderBy: { created_at: 'desc' }
  });
  
  // Apply fair rotation
  return applyFairRotation(stays.map(stay => formatStayResponse(stay)), limit);
}

async function getPopularAmenities() {
  const amenities = await prisma.roomAmenity.findMany({
    include: {
      RoomService: {
        select: { room_id: true }
      }
    }
  });
  
  return amenities
    .map(amenity => ({
      id: amenity.id,
      name: amenity.name,
      icon: getAmenityIcon(amenity.name),
      popularity_score: amenity.RoomService.length,
      is_included: true
    }))
    .sort((a, b) => b.popularity_score - a.popularity_score)
    .slice(0, 12);
}

async function getTrendingLocations() {
  // Placeholder for trending locations logic
  return [];
}

async function getSearchCategories() {
  // Placeholder for categories
  return [];
}

function formatStayResponse(stay: any) {
  return {
    ...stay,
    amenities: stay.RoomService?.map((rs: any) => rs.RoomAmenity) || [],
    images: stay.images || [],
    review_count: stay._count?.reviews || 0
  };
}

function getAppliedFilters(params: SearchParams): string[] {
  const filters: string[] = [];
  if (params.location) filters.push('location');
  if (params.price_min || params.price_max) filters.push('price');
  if (params.rating_min) filters.push('rating');
  if (params.amenities?.length) filters.push('amenities');
  if (params.guests) filters.push('guests');
  if (params.check_in && params.check_out) filters.push('dates');
  return filters;
}

async function getSuggestedLocations(query: string) {
  // Placeholder for location suggestions
  return [];
}

async function enrichWithDistance(stays: any[], userLat: number, userLng: number) {
  for (const stay of stays) {
    if (stay.latitude && stay.longitude) {
      stay.distance_km = calculateDistance(userLat, userLng, stay.latitude, stay.longitude);
    }
  }
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

async function getNearbyStays(lat: number, lng: number, radiusKm: number, limit: number) {
  const stays = await prisma.room.findMany({
    where: {
      is_published: true,
      is_active: true,
      latitude: { not: null },
      longitude: { not: null }
    },
    include: {
      users: {
        select: { id: true, name: true, is_superhost: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      }
    },
    take: limit * 2 // Get more for filtering
  });
  
  // Filter by distance and sort
  const nearbyStays = stays
    .map(stay => ({
      ...stay,
      distance_km: calculateDistance(lat, lng, stay.latitude!, stay.longitude!)
    }))
    .filter(stay => stay.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, limit);
  
  return nearbyStays.map(stay => formatStayResponse(stay));
}

async function reverseGeocode(lat: number, lng: number) {
  // Placeholder for reverse geocoding
  return {
    latitude: lat,
    longitude: lng,
    city: 'Unknown',
    country: 'Unknown'
  };
}

function calculateDistanceMatrix(items: any[], userLat: number, userLng: number) {
  const matrix: { [key: number]: number } = {};
  items.forEach(item => {
    if (item.latitude && item.longitude) {
      matrix[item.id] = calculateDistance(userLat, userLng, item.latitude, item.longitude);
    }
  });
  return matrix;
}

function calculateTrendingScore(stayCount: number, avgRating: number): number {
  // Simple trending score calculation
  return Math.round((stayCount * 0.3 + avgRating * 0.7) * 100) / 100;
}

function getAmenityIcon(amenityName: string): string {
  const iconMap: { [key: string]: string } = {
    'wifi': '📶',
    'pool': '🏊',
    'parking': '🚗',
    'kitchen': '🍳',
    'gym': '💪',
    'air conditioning': '❄️',
    'heating': '🔥',
    'tv': '📺',
    'washer': '🧺',
    'balcony': '🌅'
  };
  
  return iconMap[amenityName.toLowerCase()] || '🏠';
}

function applyFairRotation(items: any[], limit: number): any[] {
  // Simple rotation for now - can be enhanced
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, limit);
}
