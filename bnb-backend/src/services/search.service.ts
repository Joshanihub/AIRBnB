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
  async comprehensiveSearch(filters: any): Promise<{ stays: any[]; services: any[]; total_stays: number; total_services: number }> {
    const stays = await this.searchStays(filters);
    const services = await this.searchServices(filters);
    return {
      stays: stays.rooms,
      services: services.services,
      total_stays: stays.total,
      total_services: services.total
    };
  }

  async searchStays(filters: any): Promise<{ rooms: any[]; total: number }> {
    const result = await this.searchRooms({
      query: filters.location,
      category: 'STAY',
      minPrice: filters.min_price,
      maxPrice: filters.max_price,
      latitude: filters.latitude,
      longitude: filters.longitude,
      radius: filters.radius,
      checkIn: filters.check_in ? new Date(filters.check_in) : undefined,
      checkOut: filters.check_out ? new Date(filters.check_out) : undefined,
      guests: filters.adults,
      amenities: filters.amenities,
      sortBy: filters.sort_by,
      page: filters.page || 1,
      limit: filters.limit || 20
    });

    return {
      rooms: result.data,
      total: result.pagination.total
    };
  }

  async searchServices(filters: any): Promise<{ services: any[]; total: number }> {
    const where: any = {
      is_published: true,
      is_active: true,
      category: 'SERVICE'
    };

    if (filters.location) {
      where.OR = [
        { name: { contains: filters.location, mode: 'insensitive' } },
        { address: { contains: filters.location, mode: 'insensitive' } }
      ];
    }

    if (filters.min_price !== undefined || filters.max_price !== undefined) {
      where.price_per_night = {};
      if (filters.min_price !== undefined) where.price_per_night.gte = filters.min_price;
      if (filters.max_price !== undefined) where.price_per_night.lte = filters.max_price;
    }

    if (filters.serviceCategories && filters.serviceCategories.length > 0) {
      where.experience_tags = {
        hasSome: filters.serviceCategories
      };
    }

    if (filters.minRating !== undefined) {
      where.avg_rating = { gte: filters.minRating };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    // Build order by
    let orderBy: any = { created_at: 'desc' };
    switch (filters.sortBy) {
      case 'price_low':
        orderBy = { price_per_night: 'asc' };
        break;
      case 'price_high':
        orderBy = { price_per_night: 'desc' };
        break;
      case 'rating':
        orderBy = { avg_rating: 'desc' };
        break;
      case 'bookings':
        orderBy = { booking_count: 'desc' };
        break;
      case 'created_at':
      default:
        orderBy = { created_at: 'desc' };
        break;
    }

    const [services, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              trust_score: true,
              is_verified: true,
              is_superhost: true
            }
          },
          RoomImage: {
            where: { is_primary: true },
            take: 1,
            select: { 
              id: true,
              image_url: true,
              is_primary: true
            }
          },
          _count: {
            select: { 
              Review: true,
              Booking: true
            }
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    // Transform the data to match frontend expectations
    const transformedServices = services.map(service => ({
      id: service.id,
      title: service.name,
      description: service.description,
      base_price: service.price_per_night,
      currency: service.currency || 'USD',
      avg_rating: service.avg_rating ? parseFloat(service.avg_rating.toString()) : undefined,
      review_count: service.review_count,
      booking_count: service._count.Booking,
      provider: service.users ? {
        id: service.users.id,
        name: service.users.name || 'Unknown Provider',
        profile_picture_url: service.users.profile_picture_url,
        provider_rating: service.users.trust_score
      } : null,
      category: {
        id: 1,
        name: service.experience_tags?.[0] || 'Service',
        icon: '⭐'
      },
      images: service.RoomImage.map(img => ({
        id: img.id,
        image_url: img.image_url,
        is_primary: img.is_primary
      })),
      duration_minutes: 60, // Default duration since field doesn't exist
      pricing_type: 'fixed', // Default pricing type since field doesn't exist
      is_mobile_service: false, // Default since field doesn't exist
      service_area: service.address,
      auto_confirm: service.self_check_in || false, // Use self_check_in as proxy
      status: service.is_active ? 'active' : 'inactive'
    }));

    return { services: transformedServices, total };
  }

  async getSuggestions(query: string, type: 'stays' | 'services' | 'all' = 'all') {
    const suggestions = await this.getSearchSuggestions(query, 8);
    if (type === 'all') {
      return suggestions;
    }
    if (type === 'stays') {
      return suggestions.filter(s => s.type === 'location');
    }
    return suggestions.filter(s => s.type !== 'location');
  }

  async getSearchFacets(_: any) {
    const [minMaxPrice, categories, amenities] = await Promise.all([
      prisma.room.aggregate({
        where: { is_published: true, is_active: true },
        _min: { price_per_night: true },
        _max: { price_per_night: true }
      }),
      prisma.room.groupBy({
        by: ['category'],
        where: { is_published: true, is_active: true },
        _count: { id: true }
      }),
      prisma.roomAmenity.findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' }
      })
    ]);

    return {
      price: {
        min: minMaxPrice._min.price_per_night || 0,
        max: minMaxPrice._max.price_per_night || 0
      },
      categories,
      amenities
    };
  }

  async getServiceCategories() {
    return prisma.room.groupBy({
      by: ['category'],
      where: { category: { in: ['SERVICE', 'EXPERIENCE'] }, is_published: true },
      _count: { id: true }
    });
  }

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
        images: room.RoomImage.map(img => img.image_url),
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

  async getCategories() {
    // Get unique experience tags from rooms and format them as categories
    const roomsWithTags = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true
      },
      select: {
        experience_tags: true
      }
    });

    // Filter rooms that have non-empty experience_tags arrays
    const roomsWithNonEmptyTags = roomsWithTags.filter(
      room => room.experience_tags && room.experience_tags.length > 0
    );

    // Extract all unique tags
    const allTags = roomsWithNonEmptyTags
      .flatMap(room => room.experience_tags || [])
      .filter(tag => tag && tag.trim() !== '');

    const uniqueTags = [...new Set(allTags)];

    // Count occurrences of each tag
    const tagCounts = uniqueTags.map(tag => ({
      id: uniqueTags.indexOf(tag) + 1,
      name: tag,
      label: tag.charAt(0).toUpperCase() + tag.slice(1),
      icon: this.getCategoryIcon(tag),
      count: roomsWithNonEmptyTags.filter(room => 
        room.experience_tags?.includes(tag)
      ).length
    }));

    // Sort by count (descending) then by name
    return tagCounts.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  private getCategoryIcon(tag: string): string {
    const iconMap: { [key: string]: string } = {
      'safari': '🦁',
      'tour': '🚌',
      'adventure': '🏔️',
      'beach': '🏖️',
      'wildlife': '🐘',
      'cultural': '🏛️',
      'nature': '🌿',
      'hiking': '🥾',
      'photography': '📸',
      'food': '🍽️',
      'music': '🎵',
      'sports': '⚽',
      'wellness': '🧘',
      'nightlife': '🌃',
      'shopping': '🛍️',
      'history': '📚',
      'art': '🎨',
      'family': '👨‍👩‍👧‍👦',
      'romantic': '💕',
      'luxury': '💎'
    };

    const lowerTag = tag.toLowerCase();
    return iconMap[lowerTag] || '⭐';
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
