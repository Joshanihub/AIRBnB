import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import prisma from '../config/db.js';
import { Prisma } from '@prisma/client';

interface RankingFactors {
  rating_score: number;
  booking_score: number;
  recency_score: number;
  random_boost: number;
  location_boost?: number;
  personalization_boost?: number;
}

export const getPopularContent = async (req: Request, res: Response) => {
  const { type, limit = 8, sort = 'popularity', latitude, longitude } = req.query;
  
  try {
    const limitNum = parseInt(limit as string);
    const sortType = sort as string;
    const lat = latitude ? parseFloat(latitude as string) : null;
    const lng = longitude ? parseFloat(longitude as string) : null;
    
    let items;
    
    if (type === 'stay') {
      items = await getPopularStays(limitNum, sortType, lat, lng);
    } else if (type === 'experience') {
      items = await getPopularExperiences(limitNum, sortType, lat, lng);
    } else {
      return res.status(400).json({ 
        error: 'Invalid type. Must be "stay" or "experience"' 
      });
    }
    
    res.json({
      items,
      metadata: {
        type,
        sort,
        limit: limitNum,
        location_provided: !!(lat && lng)
      }
    });
    
  } catch (error: any) {
    logger.error('Get Popular Content Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve popular content." });
  }
};

export const getFeaturedContent = async (req: Request, res: Response) => {
  const { type, limit = 6, user_id, location } = req.query;
  
  try {
    const userId = user_id ? parseInt(user_id as string) : null;
    const limitNum = parseInt(limit as string);
    
    let items;
    let algorithmUsed = 'fair_rotation';
    
    if (type === 'stay') {
      items = await getRankedStays(limitNum, userId, location as string);
      algorithmUsed = 'stay_ranking_v2';
    } else if (type === 'experience') {
      items = await getRankedExperiences(limitNum, userId, location as string);
      algorithmUsed = 'experience_ranking_v2';
    } else {
      return res.status(400).json({ 
        error: 'Invalid type. Must be "stay" or "experience"' 
      });
    }
    
    // Calculate fairness score
    const fairnessScore = calculateFairnessScore(items);
    
    res.json({
      items,
      rotation_metadata: {
        algorithm_used: algorithmUsed,
        fairness_score: fairnessScore,
        rotation_boost_applied: true,
        personalization_factors: userId ? ['user_history', 'location_preference'] : ['location_preference']
      }
    });
    
  } catch (error: any) {
    logger.error('Get Featured Content Error: ' + error.message);
    res.status(500).json({ message: "Failed to retrieve featured content." });
  }
};

export const submitRankingFeedback = async (req: Request, res: Response) => {
  const { item_id, item_type, interaction_type, position_in_results, search_query } = req.body;
  const userId = (req as any).user?.id;
  
  try {
    // Store feedback for ranking improvement
    await prisma.$executeRaw`
      INSERT INTO ranking_feedback (item_id, item_type, user_id, interaction_type, position_in_results, search_query, timestamp)
      VALUES (${parseInt(item_id)}, ${item_type}, ${userId}, ${interaction_type}, ${parseInt(position_in_results)}, ${search_query}, ${new Date()})
    `;
    
    // Update item performance metrics
    await updateItemPerformance(item_id, item_type, interaction_type);
    
    res.json({ message: "Feedback recorded successfully" });
    
  } catch (error: any) {
    logger.error('Submit Ranking Feedback Error: ' + error.message);
    res.status(500).json({ message: "Failed to submit feedback." });
  }
};

async function getPopularStays(limit: number, sortType: string = 'popularity', latitude?: number | null, longitude?: number | null): Promise<any[]> {
  const stays = await prisma.room.findMany({
    where: {
      is_published: true,
      is_active: true
    },
    include: {
      users: {
        select: { id: true, name: true, is_superhost: true, trust_score: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      },
      Review: {
        select: { rating: true }
      },
      _count: {
        select: { Booking: true }
      }
    },
    orderBy: getOrderByClause(sortType),
    take: limit
  });
  
  // Calculate average ratings
  return stays.map(stay => ({
    ...stay,
    avg_rating: stay.Review.length > 0 
      ? stay.Review.reduce((sum: number, review: any) => sum + review.rating, 0) / stay.Review.length 
      : 0,
    review_count: stay.Review.length
  }));
}

function getOrderByClause(sortType: string) {
  switch (sortType) {
    case 'rating':
      return [
        { avg_rating: 'desc' as const },
        { review_count: 'desc' as const }
      ];
    case 'price_low':
      return { price_per_night: 'asc' as const };
    case 'price_high':
      return { price_per_night: 'desc' as const };
    case 'recent':
      return { created_at: 'desc' as const };
    case 'popularity':
    default:
      return [
        { Booking: { _count: 'desc' as const } },
        { avg_rating: 'desc' as const }
      ];
  }
}

async function getPopularExperiences(limit: number, sortType: string = 'popularity', latitude?: number | null, longitude?: number | null): Promise<any[]> {
  // For experiences, we'll use rooms with experience tags as the base
  const experiences = await prisma.room.findMany({
    where: {
      is_published: true,
      is_active: true,
      experience_tags: {
        isEmpty: false
      }
    },
    include: {
      users: {
        select: { id: true, name: true, trust_score: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      },
      Review: {
        select: { rating: true }
      },
      _count: {
        select: { Booking: true }
      }
    },
    orderBy: getOrderByClause(sortType),
    take: limit
  });
  
  // Calculate average ratings and format as experiences
  return experiences.map((experience: any) => ({
    ...experience,
    base_price: experience.price_per_night, // Use price as base price for experiences
    avg_rating: experience.Review.length > 0 
      ? experience.Review.reduce((sum: number, review: any) => sum + review.rating, 0) / experience.Review.length 
      : 0,
    review_count: experience.Review.length
  }));
}

async function getRankedStays(limit: number, userId?: number | null, location?: string): Promise<any[]> {
  const stays = await prisma.room.findMany({
    where: {
      is_published: true,
      is_active: true
    },
    include: {
      users: {
        select: { id: true, name: true, is_superhost: true, trust_score: true }
      },
      RoomImage: {
        where: { is_primary: true },
        take: 1
      },
      Review: {
        select: { rating: true }
      },
      _count: {
        select: { Booking: true }
      }
    }
  });
  
  // Calculate ranking scores
  const rankedStays = stays.map((stay: any) => {
    const factors = calculateRankingFactors(stay, userId, location);
    const rankingScore = calculateFinalScore(factors);
    
    return {
      ...stay,
      ranking_score: rankingScore,
      ranking_factors: factors
    };
  });
  
  // Apply fair rotation
  return applyFairRotation(rankedStays, limit);
}

async function getRankedExperiences(limit: number, userId?: number | null, location?: string): Promise<any[]> {
  const experiences = await getPopularExperiences(limit, 'popularity');
  
  // Calculate ranking scores for experiences
  const rankedExperiences = experiences.map(experience => {
    const factors = calculateRankingFactors(experience, userId, location);
    const rankingScore = calculateFinalScore(factors);
    
    return {
      ...experience,
      ranking_score: rankingScore,
      ranking_factors: factors
    };
  });
  
  // Apply fair rotation
  return applyFairRotation(rankedExperiences, limit);
}

function calculateRankingFactors(item: any, userId?: number | null, location?: string): RankingFactors {
  // Rating score (40% weight)
  const avgRating = item.avg_rating || 0;
  const ratingScore = (avgRating / 5) * 0.4;
  
  // Booking score (30% weight)
  const bookingCount = item._count?.bookings || 0;
  const maxBookings = 100; // Configurable
  const bookingScore = Math.min(bookingCount / maxBookings, 1) * 0.3;
  
  // Recency score (20% weight)
  const daysSinceCreation = Math.floor((Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60 * 24));
  const recencyScore = Math.max(0, 1 - (daysSinceCreation / 365)) * 0.2;
  
  // Random boost (10% weight) for fairness
  const randomBoost = Math.random() * 0.1;
  
  // Location boost (bonus)
  let locationBoost = 0;
  if (location && item.address?.toLowerCase().includes(location.toLowerCase())) {
    locationBoost = 0.1;
  }
  
  // Personalization boost (bonus)
  let personalizationBoost = 0;
  if (userId) {
    // Add user-specific personalization logic
    personalizationBoost = Math.random() * 0.05; // Placeholder
  }
  
  return {
    rating_score: ratingScore,
    booking_score: bookingScore,
    recency_score: recencyScore,
    random_boost: randomBoost,
    location_boost: locationBoost,
    personalization_boost: personalizationBoost
  };
}

function calculateFinalScore(factors: RankingFactors): number {
  return Object.values(factors).reduce((sum, score) => sum + score, 0);
}

function applyFairRotation(items: any[], limit: number): any[] {
  // Sort by ranking score
  const sorted = [...items].sort((a, b) => b.ranking_score - a.ranking_score);
  
  // Apply rotation to ensure fair exposure
  const rotated: any[] = [];
  const used = new Set<number>();
  
  // First pass: Take top performers
  for (let i = 0; i < Math.min(limit / 2, sorted.length); i++) {
    if (!used.has(sorted[i].id)) {
      rotated.push(sorted[i]);
      used.add(sorted[i].id);
    }
  }
  
  // Second pass: Add variety with rotation boost
  const remaining = sorted.filter(item => !used.has(item.id));
  const rotationStep = Math.max(1, Math.floor(remaining.length / (limit - rotated.length)));
  
  for (let i = 0; i < remaining.length && rotated.length < limit; i += rotationStep) {
    rotated.push(remaining[i]);
  }
  
  // Fill remaining slots if needed
  while (rotated.length < limit && remaining.length > rotated.length) {
    const nextItem = remaining.find(item => !used.has(item.id));
    if (nextItem) {
      rotated.push(nextItem);
      used.add(nextItem.id);
    } else {
      break;
    }
  }
  
  return rotated.slice(0, limit);
}

function calculateFairnessScore(items: any[]): number {
  if (items.length === 0) return 0;
  
  // Calculate distribution variance
  const scores = items.map(item => item.ranking_score);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
  
  // Lower variance = more fair
  const fairnessScore = Math.max(0, 1 - (variance / 0.25)); // Normalize to 0-1
  
  return Math.round(fairnessScore * 100) / 100;
}

async function updateItemPerformance(itemId: number, itemType: string, interactionType: string): Promise<void> {
  // Update performance metrics based on interaction type
  const weightMap = {
    'view': 1,
    'save': 5,
    'book': 10,
    'share': 3
  };
  
  const weight = weightMap[interactionType as keyof typeof weightMap] || 1;
  
  // This would update a performance tracking table
  // For now, we'll log it
  logger.info(`Performance update: ${itemType} ${itemId} +${weight} for ${interactionType}`);
}

// Create ranking feedback table if it doesn't exist
export const initializeRankingSystem = async () => {
  try {
    // Check if rankingFeedback table exists, create if not
    const hasTable = await prisma.$queryRaw`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ranking_feedback'
      );
    `;
    
    if (!hasTable) {
      await prisma.$executeRaw`
        CREATE TABLE ranking_feedback (
          id SERIAL PRIMARY KEY,
          item_id INTEGER NOT NULL,
          item_type VARCHAR(50) NOT NULL,
          user_id INTEGER,
          interaction_type VARCHAR(50) NOT NULL,
          position_in_results INTEGER,
          search_query TEXT,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE INDEX idx_ranking_feedback_item ON ranking_feedback(item_id, item_type);
        CREATE INDEX idx_ranking_feedback_user ON ranking_feedback(user_id);
        CREATE INDEX idx_ranking_feedback_timestamp ON ranking_feedback(timestamp);
      `;
      
      logger.info('Ranking feedback table created successfully');
    }
  } catch (error) {
    logger.error('Failed to initialize ranking system:', error);
  }
};
