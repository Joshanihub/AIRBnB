import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

interface ExperienceFilters {
  city?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

interface Pagination {
  limit: number;
  offset: number;
}

/**
 * Experiences Service
 * Handles business logic for experiences/activities
 */
class ExperiencesService {
  /**
   * Get experiences with filters and pagination
   */
  async getExperiences(filters: ExperienceFilters, pagination: Pagination) {
    try {
      const where: any = {
        is_active: true,
      };

      // Apply filters
      if (filters.city) {
        where.city = {
          contains: filters.city,
          mode: 'insensitive',
        };
      }

      if (filters.category) {
        where.category = filters.category;
      }

      if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.price = {};
        if (filters.minPrice !== undefined) {
          where.price.gte = filters.minPrice;
        }
        if (filters.maxPrice !== undefined) {
          where.price.lte = filters.maxPrice;
        }
      }

      const experiences = await prisma.experiences.findMany({
        where,
        take: pagination.limit,
        skip: pagination.offset,
        orderBy: {
          created_at: 'desc',
        },
      });

      return experiences;
    } catch (error) {
      logger.error('ExperiencesService.getExperiences error:', error);
      throw error;
    }
  }

  /**
   * Get single experience by ID
   */
  async getExperienceById(id: string) {
    try {
      const experience = await prisma.experiences.findFirst({
        where: {
          id,
          is_active: true,
        },
      });

      return experience;
    } catch (error) {
      logger.error('ExperiencesService.getExperienceById error:', error);
      throw error;
    }
  }

  /**
   * Get featured experiences
   */
  async getFeaturedExperiences(limit: number = 8) {
    try {
      const experiences = await prisma.experiences.findMany({
        where: {
          is_active: true,
          is_featured: true,
        },
        take: limit,
        orderBy: {
          created_at: 'desc',
        },
      });

      return experiences;
    } catch (error) {
      logger.error('ExperiencesService.getFeaturedExperiences error:', error);
      throw error;
    }
  }
}

export default ExperiencesService;
