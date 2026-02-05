import { PrismaClient, Room, Service, ServiceCategory } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export interface SearchFilters {
  // Location
  location?: string;
  latitude?: number;
  longitude?: number;
  radius?: number; // km
  service_area?: string; // for services
  
  // Dates
  check_in?: Date;
  check_out?: Date;
  service_date?: Date;
  
  // Guests
  adults?: number;
  children?: number;
  infants?: number;
  pets?: boolean;
  
  // Price
  min_price?: number;
  max_price?: number;
  
  // Property/Service filters
  property_types?: string[];
  amenities?: string[];
  service_categories?: string[];
  instant_book?: boolean;
  self_check_in?: boolean;
  is_eco?: boolean;
  
  // Pagination
  page?: number;
  limit?: number;
  sort_by?: string;
  order?: 'asc' | 'desc';
}

export interface SearchResult {
  stays?: Room[];
  services?: Service[];
  total_stays: number;
  total_services: number;
  categories: ServiceCategory[];
  facets: {
    price_ranges: { min: number; max: number; count: number }[];
    amenities: { name: string; count: number }[];
    property_types: { type: string; count: number }[];
    service_categories: { category: string; count: number }[];
  };
}

export class SearchService {
  async comprehensiveSearch(filters: SearchFilters): Promise<SearchResult> {
    try {
      logger.info('Starting comprehensive search', { filters });
      
      const [stays, services, categories, facets] = await Promise.all([
        this.searchStays(filters),
        this.searchServices(filters),
        this.getServiceCategories(),
        this.getSearchFacets(filters)
      ]);

      return {
        stays: stays.rooms,
        services: services.services,
        total_stays: stays.total,
        total_services: services.total,
        categories,
        facets
      };
    } catch (error) {
      logger.error('Comprehensive search failed', { error, filters });
      throw error;
    }
  }

  public async searchStays(filters: SearchFilters) {
    const where: any = {
      is_active: true,
      is_published: true,
      owner: {
        host_approved: true,
        is_active: true
      }
    };

    // Location filtering
    if (filters.location) {
      where.OR = [
        { address: { contains: filters.location, mode: 'insensitive' } },
        { name: { contains: filters.location, mode: 'insensitive' } }
      ];
    }

    // Geospatial search
    if (filters.latitude && filters.longitude && filters.radius) {
      // Using approximate distance calculation
      const latRange = filters.radius / 111; // 1 degree ≈ 111 km
      const lngRange = filters.radius / (111 * Math.cos(filters.latitude * Math.PI / 180));
      
      where.latitude = {
        gte: filters.latitude - latRange,
        lte: filters.latitude + latRange
      };
      where.longitude = {
        gte: filters.longitude - lngRange,
        lte: filters.longitude + lngRange
      };
    }

    // Availability check
    if (filters.check_in && filters.check_out) {
      where.bookings = {
        none: {
          AND: [
            { status: { in: ['confirmed', 'checked_in'] } },
            {
              OR: [
                {
                  AND: [
                    { check_in: { lte: filters.check_out } },
                    { check_out: { gte: filters.check_in } }
                  ]
                }
              ]
            }
          ]
        }
      };

      where.blocked_dates = {
        none: {
          AND: [
            { start_date: { lte: filters.check_out } },
            { end_date: { gte: filters.check_in } }
          ]
        }
      };
    }

    // Capacity filtering
    if (filters.adults || filters.children || filters.infants) {
      const totalGuests = (filters.adults || 0) + (filters.children || 0) + (filters.infants || 0);
      where.capacity = { gte: totalGuests };
    }

    // Price filtering
    if (filters.min_price || filters.max_price) {
      where.price_per_night = {};
      if (filters.min_price) where.price_per_night.gte = filters.min_price;
      if (filters.max_price) where.price_per_night.lte = filters.max_price;
    }

    // Amenities filtering
    if (filters.amenities && filters.amenities.length > 0) {
      where.services = {
        some: {
          service: {
            name: { in: filters.amenities }
          }
        }
      };
    }

    // Boolean filters
    if (filters.instant_book) where.self_check_in = true;
    if (filters.self_check_in) where.self_check_in = true;
    if (filters.is_eco) where.is_eco = true;

    // Sorting
    const orderBy: any = {};
    switch (filters.sort_by) {
      case 'price_low':
        orderBy.price_per_night = 'asc';
        break;
      case 'price_high':
        orderBy.price_per_night = 'desc';
        break;
      case 'rating':
        orderBy.avg_rating = 'desc';
        break;
      case 'reviews':
        orderBy.review_count = 'desc';
        break;
      default:
        orderBy.created_at = 'desc';
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              is_superhost: true
            }
          },
          images: {
            where: { is_primary: true },
            take: 1
          },
          services: {
            include: { service: true }
          },
          reviews: {
            select: { rating: true },
            take: 5
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.room.count({ where })
    ]);

    return { rooms, total };
  }

  public async searchServices(filters: SearchFilters) {
    const where: any = {
      is_active: true,
      status: 'approved',
      provider: {
        provider_approved: true,
        is_active: true
      }
    };

    // Location and service area filtering
    if (filters.location) {
      where.OR = [
        { service_area: { contains: filters.location, mode: 'insensitive' } },
        { title: { contains: filters.location, mode: 'insensitive' } },
        { description: { contains: filters.location, mode: 'insensitive' } }
      ];
    }

    // Category filtering
    if (filters.service_categories && filters.service_categories.length > 0) {
      where.category = {
        name: { in: filters.service_categories }
      };
    }

    // Date filtering for services
    if (filters.service_date) {
      const dayOfWeek = filters.service_date.getDay();
      where.availability = {
        some: {
          day_of_week: dayOfWeek,
          is_available: true
        }
      };
    }

    // Price filtering
    if (filters.min_price || filters.max_price) {
      where.base_price = {};
      if (filters.min_price) where.base_price.gte = filters.min_price;
      if (filters.max_price) where.base_price.lte = filters.max_price;
    }

    // Mobile service filter
    if (filters.location && !filters.service_area) {
      where.is_mobile_service = true;
    }

    // Sorting
    const orderBy: any = {};
    switch (filters.sort_by) {
      case 'price_low':
        orderBy.base_price = 'asc';
        break;
      case 'price_high':
        orderBy.base_price = 'desc';
        break;
      case 'rating':
        orderBy.avg_rating = 'desc';
        break;
      case 'reviews':
        orderBy.review_count = 'desc';
        break;
      case 'bookings':
        orderBy.booking_count = 'desc';
        break;
      default:
        orderBy.created_at = 'desc';
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        include: {
          provider: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              provider_rating: true,
              provider_review_count: true
            }
          },
          category: true,
          images: {
            where: { is_primary: true },
            take: 1
          },
          availability: true,
          add_ons: true,
          pricing_tiers: true,
          reviews: {
            select: { rating: true },
            take: 5
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.service.count({ where })
    ]);

    return { services, total };
  }

  public async getServiceCategories(): Promise<ServiceCategory[]> {
    return prisma.serviceCategory.findMany({
      where: { is_active: true },
      orderBy: { sort_order: 'asc' }
    });
  }

  public async getSearchFacets(filters: SearchFilters) {
    // Get price ranges for stays
    const stayPrices = await prisma.room.aggregate({
      where: {
        is_active: true,
        is_published: true
      },
      _min: { price_per_night: true },
      _max: { price_per_night: true }
    });

    // Get price ranges for services
    const servicePrices = await prisma.service.aggregate({
      where: {
        is_active: true,
        status: 'approved'
      },
      _min: { base_price: true },
      _max: { base_price: true }
    });

    // Get popular amenities
    const amenities = await prisma.roomAmenity.findMany({
      include: {
        _count: {
          select: { rooms: true }
        }
      },
      take: 20
    });

    // Sort by room count
    amenities.sort((a, b) => b._count.rooms - a._count.rooms);

    return {
      price_ranges: [
        {
          min: stayPrices._min.price_per_night || 0,
          max: stayPrices._max.price_per_night || 1000,
          count: await prisma.room.count({
            where: { is_active: true, is_published: true }
          })
        }
      ],
      amenities: amenities.map(amenity => ({
        name: amenity.name,
        count: amenity._count.rooms
      })),
      property_types: [], // Would need to be implemented based on property categorization
      service_categories: await Promise.all(
        (await this.getServiceCategories()).map(async cat => ({
          category: cat.name,
          count: await prisma.service.count({
            where: { category_id: cat.id, is_active: true, status: 'approved' }
          })
        }))
      )
    };
  }

  async getSuggestions(query: string, type: 'stays' | 'services' | 'all' = 'all') {
    try {
      const suggestions: any = { stays: [], services: [] };

      if (type === 'stays' || type === 'all') {
        suggestions.stays = await prisma.room.findMany({
          where: {
            is_active: true,
            is_published: true,
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { address: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            name: true,
            address: true,
            price_per_night: true,
            images: {
              where: { is_primary: true },
              take: 1
            }
          },
          take: 5
        });
      }

      if (type === 'services' || type === 'all') {
        suggestions.services = await prisma.service.findMany({
          where: {
            is_active: true,
            status: 'approved',
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
              { category: { name: { contains: query, mode: 'insensitive' } } }
            ]
          },
          select: {
            id: true,
            title: true,
            base_price: true,
            category: {
              select: { name: true }
            },
            images: {
              where: { is_primary: true },
              take: 1
            }
          },
          take: 5
        });
      }

      return suggestions;
    } catch (error) {
      logger.error('Search suggestions failed', { error, query });
      throw error;
    }
  }
}
