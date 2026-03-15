import { Request, Response } from 'express';
import { PrismaClient, ExperienceCategory, Experience } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

// Get all experiences with filtering and search
export const getExperiences = async (req: Request, res: Response) => {
  try {
    const {
      category,
      q: searchQuery,
      minPrice,
      maxPrice,
      rating_min,
      sort_by = 'featured',
      page = 1,
      limit = 20
    } = req.query;

    const where: any = {
      is_active: true
    };

    // Category filter
    if (category && category !== 'All') {
      where.category = category as ExperienceCategory;
    }

    // Search filter
    if (searchQuery) {
      where.OR = [
        { name: { contains: searchQuery as string, mode: 'insensitive' } },
        { description: { contains: searchQuery as string, mode: 'insensitive' } },
        { location: { contains: searchQuery as string, mode: 'insensitive' } }
      ];
    }

    // Price filter
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    // Rating filter
    if (rating_min) {
      where.rating = { gte: parseFloat(rating_min as string) };
    }

    // Sorting
    let orderBy: any = { created_at: 'desc' };
    switch (sort_by) {
      case 'price_low':
        orderBy = { price: 'asc' };
        break;
      case 'price_high':
        orderBy = { price: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: 'desc' };
        break;
      case 'popular':
        orderBy = { review_count: 'desc' };
        break;
      default:
        orderBy = { created_at: 'desc' };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [experiences, total] = await Promise.all([
      prisma.experience.findMany({
        where,
        orderBy,
        skip,
        take: parseInt(limit as string),
        include: {
          host: {
            select: {
              id: true,
              name: true,
              is_superhost: true,
              trust_score: true,
              profile_picture_url: true
            }
          }
        }
      }),
      prisma.experience.count({ where })
    ]);

    // Transform data for frontend compatibility
    const transformedExperiences = experiences.map(exp => ({
      id: exp.id.toString(),
      name: exp.name,
      title: exp.name, // For compatibility
      description: exp.description,
      category: exp.category,
      location: exp.location,
      price: exp.price,
      price_per_night: exp.price, // For compatibility
      currency: exp.currency,
      rating: exp.rating,
      avg_rating: exp.rating, // For compatibility
      review_count: exp.review_count,
      reviewCount: exp.review_count, // For compatibility
      duration: exp.duration,
      max_group_size: exp.max_group_size,
      maxGroupSize: exp.max_group_size, // For compatibility
      images: exp.images as string[],
      host: {
        name: exp.host.name,
        isSuperhost: exp.host.is_superhost,
        trustScore: exp.host.trust_score,
        profile_picture_url: exp.host.profile_picture_url
      },
      eco_score: exp.eco_score,
      ecoVerified: exp.eco_verified,
      sustainability_tags: exp.sustainability_tags,
      is_fixed_price: exp.is_fixed_price
    }));

    res.json({
      experiences: transformedExperiences,
      data: transformedExperiences, // For compatibility
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Error fetching experiences:', error);
    res.status(500).json({ error: 'Failed to fetch experiences' });
  }
};

// Get single experience by ID
export const getExperienceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const experience = await prisma.experience.findUnique({
      where: { id: parseInt(id) },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            is_superhost: true,
            trust_score: true,
            profile_picture_url: true
          }
        },
        reviews: {
          include: {
            user: {
              select: {
                name: true,
                profile_picture_url: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          take: 10
        }
      }
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    // Transform for frontend compatibility
    const transformedExperience = {
      id: experience.id.toString(),
      name: experience.name,
      title: experience.name,
      description: experience.description,
      category: experience.category,
      location: experience.location,
      price: experience.price,
      currency: experience.currency,
      rating: experience.rating,
      review_count: experience.review_count,
      duration: experience.duration,
      max_group_size: experience.max_group_size,
      images: experience.images as string[],
      host: {
        name: experience.host.name,
        isSuperhost: experience.host.is_superhost,
        trustScore: experience.host.trust_score,
        profile_picture_url: experience.host.profile_picture_url
      },
      eco_score: experience.eco_score,
      ecoVerified: experience.eco_verified,
      sustainability_tags: experience.sustainability_tags,
      is_fixed_price: experience.is_fixed_price,
      reviews: experience.reviews.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        created_at: review.created_at,
        user: {
          name: review.user.name,
          profile_picture_url: review.user.profile_picture_url
        }
      }))
    };

    res.json(transformedExperience);
  } catch (error) {
    console.error('Error fetching experience:', error);
    res.status(500).json({ error: 'Failed to fetch experience' });
  }
};

// Create new experience (host only)
export const createExperience = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const {
      name,
      description,
      category,
      location,
      price,
      currency = 'USD',
      duration = 'Flexible',
      max_group_size = 2,
      images = [],
      sustainability_tags = [],
      is_fixed_price = false
    } = req.body;

    const experience = await prisma.experience.create({
      data: {
        name,
        description,
        category: category as ExperienceCategory,
        location,
        price: parseFloat(price),
        currency,
        duration,
        max_group_size: parseInt(max_group_size),
        images,
        host_id: req.user.id,
        sustainability_tags,
        is_fixed_price
      },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            is_superhost: true,
            trust_score: true,
            profile_picture_url: true
          }
        }
      }
    });

    res.status(201).json(experience);
  } catch (error) {
    console.error('Error creating experience:', error);
    res.status(500).json({ error: 'Failed to create experience' });
  }
};

// Update experience (host only)
export const updateExperience = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { id } = req.params;
    const experience = await prisma.experience.findUnique({
      where: { id: parseInt(id) }
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    if (experience.host_id !== req.user.id && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Not authorized to update this experience' });
    }

    const updatedExperience = await prisma.experience.update({
      where: { id: parseInt(id) },
      data: req.body,
      include: {
        host: {
          select: {
            id: true,
            name: true,
            is_superhost: true,
            trust_score: true,
            profile_picture_url: true
          }
        }
      }
    });

    res.json(updatedExperience);
  } catch (error) {
    console.error('Error updating experience:', error);
    res.status(500).json({ error: 'Failed to update experience' });
  }
};

// Delete experience (host only)
export const deleteExperience = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { id } = req.params;
    const experience = await prisma.experience.findUnique({
      where: { id: parseInt(id) }
    });

    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    if (experience.host_id !== req.user.id && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Not authorized to delete this experience' });
    }

    await prisma.experience.delete({
      where: { id: parseInt(id) }
    });

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting experience:', error);
    res.status(500).json({ error: 'Failed to delete experience' });
  }
};

// Get experience categories
export const getExperienceCategories = async (req: Request, res: Response) => {
  try {
    const categories = Object.values(ExperienceCategory).map(cat => ({
      id: cat,
      name: cat,
      label: cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' '),
      icon: getCategoryIcon(cat),
      count: 0 // Will be populated with actual counts
    }));

    // Get actual counts
    const counts = await prisma.experience.groupBy({
      by: ['category'],
      where: { is_active: true },
      _count: { category: true }
    });

    const categoriesWithCounts = categories.map(cat => {
      const countData = counts.find(c => c.category === cat.id);
      return { ...cat, count: countData?._count.category || 0 };
    });

    res.json(categoriesWithCounts);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

function getCategoryIcon(category: ExperienceCategory): string {
  const icons = {
    EXPERIENCE: '🌟',
    ACTIVITY: '🎯',
    ADVENTURE: '🏔️',
    CULTURAL: '🏛️',
    WILDLIFE: '🦁',
    LUXURY: '💎',
    FAMILY: '👨‍👩‍👧‍👦',
    ROMANTIC: '💕',
    BUSINESS: '💼'
  };
  return icons[category] || '🌟';
}
