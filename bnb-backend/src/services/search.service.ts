import prisma from '../config/db.js';
import { cacheService } from './cache.service.js';

interface SearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  latitude?: number;
  longitude?: number;
  radius?: number;
  checkIn?: Date;
  checkOut?: Date;
  guests?: number;
  amenities?: string[];
  minRating?: number;
  sortBy?: string;
  page: number;
  limit: number;
}

interface SearchResult {
  data: any[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  appliedFilters: Partial<SearchFilters>;
}

export class SearchService {
  async searchRooms(filters: SearchFilters): Promise<SearchResult> {
    const {
      query,
      category,
      minPrice,
      maxPrice,
      latitude,
      longitude,
      radius = 10,
      checkIn,
      checkOut,
      guests,
      amenities,
      minRating,
      sortBy = 'relevance',
      page = 1,
      limit = 20
    } = filters;

    const offset = (page - 1) * limit;

    // Build where clause
    const where: any = {
      is_published: true,
      is_active: true
    };

    // Text search
    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }

    // Category filter
    if (category) {
      where.category = category;
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price_per_night = {};
      if (minPrice !== undefined) where.price_per_night.gte = minPrice;
      if (maxPrice !== undefined) where.price_per_night.lte = maxPrice;
    }

    // Guest capacity
    if (guests) {
      where.capacity = { gte: guests };
    }

    // Rating filter
    if (minRating) {
      where.avg_rating = { gte: minRating };
    }

    // Location-based search with PostGIS
    if (latitude && longitude) {
      // Use PostGIS ST_DWithin for distance search
      where.location = {
        not: null // Ensure location is set
      };
      // Note: PostGIS distance queries would be added here
      // For now, use simple bounding box approximation
      const latDelta = (radius / 111.32); // ~111km per degree latitude
      const lonDelta = (radius / (111.32 * Math.cos(latitude * Math.PI / 180)));

      where.latitude = {
        gte: latitude - latDelta,
        lte: latitude + latDelta
      };
      where.longitude = {
        gte: longitude - lonDelta,
        lte: longitude + lonDelta
      };
    }

    // Availability filter (check for conflicting bookings)
    if (checkIn && checkOut) {
      where.NOT = {
        Booking: {
          some: {
            OR: [
              {
                check_in: { lte: checkOut },
                check_out: { gte: checkIn }
              }
            ],
            status: { in: ['confirmed', 'checked_in'] }
          }
        }
      };
    }

    // Amenities filter
    if (amenities && amenities.length > 0) {
      where.RoomService = {
        some: {
          RoomAmenity: {
            name: { in: amenities }
          }
        }
      };
    }

    // Build order by
    let orderBy: any = { created_at: 'desc' };
    switch (sortBy) {
      case 'price_low':
        orderBy = { price_per_night: 'asc' };
        break;
      case 'price_high':
        orderBy = { price_per_night: 'desc' };
        break;
      case 'rating':
        orderBy = { avg_rating: 'desc' };
        break;
      case 'newest':
        orderBy = { created_at: 'desc' };
        break;
      case 'relevance':
      default:
        // For relevance, prioritize by rating and recency
        orderBy = [
          { avg_rating: 'desc' },
          { review_count: 'desc' },
          { created_at: 'desc' }
        ];
    }

    // Execute search
    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              name: true,
              trust_score: true,
              is_verified: true,
              is_superhost: true
            }
          },
          RoomImage: {
            where: { is_primary: true },
            take: 1,
            select: { image_url: true }
          },
          RoomService: {
            include: {
              RoomAmenity: {
                select: { name: true }
              }
            }
          },
          _count: {
            select: { Review: true }
          }
        },
        orderBy,
        skip: offset,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    // Calculate distance if location provided
    const results = rooms.map(room => {
      let distance: number | undefined;
      if (latitude && longitude && room.latitude && room.longitude) {
        distance = this.calculateDistance(
          latitude, longitude,
          room.latitude, room.longitude
        );
      }

      return {
        ...room,
        distance,
        primaryImage: room.RoomImage[0]?.image_url,
        amenities: room.RoomService.map(rs => rs.RoomAmenity.name)
      };
    });

    // Filter by distance if PostGIS not available
    const filteredResults = results.filter(room => {
      if (!latitude || !longitude || !room.distance) return true;
      return room.distance <= radius;
    });

    return {
      data: filteredResults,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      appliedFilters: {
        query,
        category,
        minPrice,
        maxPrice,
        latitude,
        longitude,
        radius,
        checkIn,
        checkOut,
        guests,
        minRating,
        sortBy
      }
    };
  }

  async getSearchSuggestions(query: string, limit: number = 5) {
    if (!query || query.length < 2) return [];

    // Search for room names, locations, and amenities
    const [rooms, amenities] = await Promise.all([
      prisma.room.findMany({
        where: {
          is_published: true,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { address: { contains: query, mode: 'insensitive' } }
          ]
        },
        select: {
          name: true,
          address: true
        },
        take: limit
      }),
      prisma.roomAmenity.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' }
        },
        select: { name: true },
        take: limit
      })
    ]);

    const suggestions = [
      ...rooms.map(r => ({ type: 'location', text: r.address || r.name })),
      ...amenities.map(a => ({ type: 'amenity', text: a.name }))
    ];

    // Remove duplicates and limit
    const unique = suggestions.filter((s, index, arr) =>
      arr.findIndex(x => x.text === s.text) === index
    );

    return unique.slice(0, limit);
  }

  async getPopularDestinations() {
    // Get top destinations based on booking count
    const destinations = await prisma.room.groupBy({
      by: ['address'],
      where: {
        address: { not: null },
        is_published: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 10
    });

    return destinations
      .filter(d => d.address)
      .map(d => ({
        name: d.address!,
        count: d._count.id
      }));
  }

  async getOutcomes() {
    // Get outcome categories
    const outcomes = await prisma.outcomeCategory.findMany({
      where: {
        is_active: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    return outcomes;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}
