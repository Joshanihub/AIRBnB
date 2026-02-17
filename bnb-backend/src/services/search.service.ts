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
      is_active: true
    };

    if (filters.query) {
      where.OR = [
        { title: { contains: filters.query, mode: 'insensitive' } },
        { description: { contains: filters.query, mode: 'insensitive' } },
        { service_area: { contains: filters.query, mode: 'insensitive' } }
      ];
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.base_price = {};
      if (filters.minPrice !== undefined) where.base_price.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.base_price.lte = filters.maxPrice;
    }

    if (filters.serviceCategories && filters.serviceCategories.length > 0) {
      where.category_id = {
        in: filters.serviceCategories
      };
    }

    if (filters.minRating !== undefined) {
      where.avg_rating = { gte: filters.minRating };
    }

    if (filters.instantBook !== undefined) {
      where.auto_confirm = filters.instantBook;
    }

    if (filters.mobileService !== undefined) {
      where.is_mobile_service = filters.mobileService;
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    // Build order by
    let orderBy: any = { created_at: 'desc' };
    switch (filters.sortBy) {
      case 'price_low':
        orderBy = { base_price: 'asc' };
        break;
      case 'price_high':
        orderBy = { base_price: 'desc' };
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

    const services = await prisma.service.findMany({
      where,
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            is_verified: true,
            trust_score: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            icon: true
          }
        },
        images: {
          where: { is_primary: true },
          take: 1
        }
      },
      orderBy,
      skip,
      take: limit
    });

    const total = await prisma.service.count({ where });

    return { services, total };
  }

  async searchRooms(filters: SearchFilters): Promise<SearchResult> {
    const where: any = {
      is_published: true,
      is_active: true
    };

    if (filters.query) {
      where.OR = [
        { name: { contains: filters.query, mode: 'insensitive' } },
        { description: { contains: filters.query, mode: 'insensitive' } },
        { about_space: { contains: filters.query, mode: 'insensitive' } }
      ];
    }

    if (filters.category) {
      where.experience_tags = {
        hasSome: [filters.category]
      };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price_per_night = {};
      if (filters.minPrice !== undefined) where.price_per_night.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.price_per_night.lte = filters.maxPrice;
    }

    if (filters.guests) {
      where.capacity = { gte: filters.guests };
    }

    if (filters.minRating !== undefined) {
      where.avg_rating = { gte: filters.minRating };
    }

    if (filters.amenities && filters.amenities.length > 0) {
      where.amenities = {
        hasSome: filters.amenities
      };
    }

    // Date availability filter
    if (filters.checkIn && filters.checkOut) {
      where.NOT = {
        Booking: {
          some: {
            OR: [
              {
                check_in: { lte: filters.checkIn },
                check_out: { gt: filters.checkIn }
              },
              {
                check_in: { lt: filters.checkOut },
                check_out: { gte: filters.checkOut }
              },
              {
                check_in: { gte: filters.checkIn },
                check_out: { lte: filters.checkOut }
              }
            ],
            status: { in: ['pending', 'confirmed'] }
          }
        }
      };
    }

    // Location filter
    if (filters.latitude && filters.longitude) {
      const radius = filters.radius || 10; // default 10km
      where.latitude = { gte: filters.latitude - (radius / 111) };
      where.longitude = { gte: filters.longitude - (radius / (111 * Math.cos(filters.latitude * Math.PI / 180))) };
      where.latitude = { lte: filters.latitude + (radius / 111) };
      where.longitude = { lte: filters.longitude + (radius / (111 * Math.cos(filters.latitude * Math.PI / 180))) };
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
      case 'created_at':
      default:
        orderBy = { created_at: 'desc' };
        break;
    }

    const [rooms, total] = await Promise.all([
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

    return {
      data: rooms,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      appliedFilters: filters
    };
  }

  async getSearchSuggestions(query: string, type: string = 'all', limit: number = 10): Promise<any[]> {
    const suggestions: any[] = [];

    if (type === 'all' || type === 'destinations') {
      const destinations = await prisma.room.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { address: { contains: query, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          name: true,
          address: true,
          location: true,
          latitude: true,
          longitude: true
        },
        take: limit / 2
      });

      suggestions.push(...destinations.map(dest => ({
        type: 'destination',
        id: dest.id,
        name: dest.name,
        description: dest.address,
        location: { lat: dest.latitude, lng: dest.longitude }
      })));
    }

    if (type === 'all' || type === 'experiences') {
      const experiences = await prisma.room.findMany({
        where: {
          experience_tags: {
            hasSome: [query]
          }
        },
        select: {
          id: true,
          experience_tags: true
        },
        take: limit / 2
      });

      suggestions.push(...experiences.map(exp => ({
        type: 'experience',
        id: exp.id,
        name: exp.experience_tags[0],
        description: 'Experience tag'
      })));
    }

    return suggestions.slice(0, limit);
  }

  async getSearchFacets(): Promise<any> {
    const [categories, priceRange] = await Promise.all([
      prisma.room.findMany({
        select: { experience_tags: true },
        distinct: ['experience_tags']
      }),
      prisma.room.aggregate({
        _min: { price_per_night: true },
        _max: { price_per_night: true }
      })
    ]);

    return {
      categories: categories.flatMap(c => c.experience_tags),
      priceRange: {
        min: priceRange._min.price_per_night || 0,
        max: priceRange._max.price_per_night || 1000
      }
    };
  }

  async getServiceCategories(): Promise<any[]> {
    try {
      return await prisma.businessService.findMany({
        where: { is_active: true },
        orderBy: { created_at: 'asc' }
      });
    } catch (error) {
      // If the table doesn't exist yet, return empty array
      return [];
    }
  }

  async getPopularDestinations(): Promise<any[]> {
    const destinations = await prisma.room.findMany({
      where: {
        is_published: true,
        review_count: { gte: 5 }
      },
      select: {
        id: true,
        name: true,
        address: true,
        location: true,
        avg_rating: true,
        review_count: true,
        RoomImage: {
          where: { is_primary: true },
          take: 1
        }
      },
      orderBy: {
        review_count: 'desc'
      },
      take: 10
    });

    return destinations.map(dest => ({
      ...dest,
      image: dest.RoomImage[0]?.image_url || '/placeholder-destination.jpg'
    }));
  }

  async getOutcomes(): Promise<any[]> {
    // Return predefined outcome categories
    return [
      {
        id: 'romantic_getaway',
        name: 'Romantic Getaway',
        description: 'Perfect for couples',
        icon: '❤️'
      },
      {
        id: 'family_fun',
        name: 'Family Fun',
        description: 'Great for kids and parents',
        icon: '👨‍👩‍👧‍👦'
      },
      {
        id: 'business_travel',
        name: 'Business Travel',
        description: 'Work-friendly spaces',
        icon: '💼'
      },
      {
        id: 'adventure',
        name: 'Adventure',
        description: 'For the thrill-seekers',
        icon: '🏔️'
      },
      {
        id: 'relaxation',
        name: 'Relaxation',
        description: 'Unwind and recharge',
        icon: '🧘'
      }
    ];
  }

  async getCategories(): Promise<any[]> {
    try {
      const categories = await prisma.businessService.findMany({
        where: { is_active: true },
        orderBy: { created_at: 'asc' }
      });

      return categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        description: cat.description,
        icon: cat.icon || this.getCategoryIcon(cat.name)
      }));
    } catch (error) {
      // If the table doesn't exist yet, return empty array
      return [];
    }
  }

  private getCategoryIcon(tag: string): string {
    const iconMap: { [key: string]: string } = {
      'beach': '🏖️',
      'mountain': '🏔️',
      'city': '🏙️',
      'countryside': '🌾',
      'lake': '🏞️',
      'forest': '🌲',
      'desert': '🏜️',
      'island': '🏝️',
      'snow': '❄️',
      'tropical': '🌴'
    };
    return iconMap[tag.toLowerCase()] || '📍';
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
