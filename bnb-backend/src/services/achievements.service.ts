/**
 * Host Achievements Service
 * Manages badges, achievements, and host recognition system
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';

interface Achievement {
  id?: number;
  code: string;
  name: string;
  description: string;
  icon: string;
  category: 'hosting' | 'reviews' | 'reliability' | 'hospitality' | 'business';
  criteria: {
    type: string;
    threshold: number;
    timeframe?: string;
  };
  is_active: boolean;
}

interface UserAchievement {
  userId: number;
  achievementId: number;
  earnedAt: Date;
  progress?: number;
}

interface HostStats {
  totalBookings: number;
  totalGuests: number;
  avgRating: number;
  totalReviews: number;
  responseRate: number;
  cancellationRate: number;
  onTimeCheckinRate: number;
  yearsHosting: number;
}

// Default achievements configuration
const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  // Hosting Milestones
  { code: 'first_booking', name: 'First Steps', description: 'Welcome your first guest', icon: '🎉', category: 'hosting', criteria: { type: 'bookings', threshold: 1 }, is_active: true },
  { code: '10_bookings', name: 'Getting Started', description: 'Host 10 guests', icon: '🏠', category: 'hosting', criteria: { type: 'bookings', threshold: 10 }, is_active: true },
  { code: '50_bookings', name: 'Experienced Host', description: 'Host 50 guests', icon: '🌟', category: 'hosting', criteria: { type: 'bookings', threshold: 50 }, is_active: true },
  { code: '100_bookings', name: 'Super Host', description: 'Host 100 guests', icon: '🏆', category: 'hosting', criteria: { type: 'bookings', threshold: 100 }, is_active: true },
  { code: '500_bookings', name: 'Host Legend', description: 'Host 500 guests', icon: '👑', category: 'hosting', criteria: { type: 'bookings', threshold: 500 }, is_active: true },
  
  // Reviews
  { code: 'first_review', name: 'First Impression', description: 'Receive your first review', icon: '⭐', category: 'reviews', criteria: { type: 'reviews', threshold: 1 }, is_active: true },
  { code: '10_reviews', name: 'Well Reviewed', description: 'Receive 10 reviews', icon: '📝', category: 'reviews', criteria: { type: 'reviews', threshold: 10 }, is_active: true },
  { code: '50_reviews', name: 'Trusted Voice', description: 'Receive 50 reviews', icon: '🏅', category: 'reviews', criteria: { type: 'reviews', threshold: 50 }, is_active: true },
  { code: '5_star_streak', name: 'Perfect Record', description: 'Maintain 5-star rating for 10 consecutive reviews', icon: '✨', category: 'reviews', criteria: { type: 'five_star_streak', threshold: 10 }, is_active: true },
  
  // Reliability
  { code: 'no_cancellations', name: 'Reliable', description: 'Never cancel a confirmed booking', icon: '🤝', category: 'reliability', criteria: { type: 'no_cancellations', threshold: 0 }, is_active: true },
  { code: 'fast_response', name: 'Quick Responder', description: 'Respond to 90% of inquiries within 1 hour', icon: '⚡', category: 'reliability', criteria: { type: 'response_rate', threshold: 90 }, is_active: true },
  { code: 'on_time_checkin', name: 'Punctual Host', description: '95% on-time check-ins', icon: '⏰', category: 'reliability', criteria: { type: 'on_time_checkin', threshold: 95 }, is_active: true },
  
  // Hospitality
  { code: 'superhost', name: 'Superhost', description: 'Achieve Superhost status', icon: '🏅', category: 'hospitality', criteria: { type: 'superhost', threshold: 1 }, is_active: true },
  { code: 'guest_favorite', name: 'Guest Favorite', description: 'Have a listing marked as Guest Favorite', icon: '❤️', category: 'hospitality', criteria: { type: 'guest_favorite', threshold: 1 }, is_active: true },
  { code: 'above_beyond', name: 'Above & Beyond', description: 'Received 5 mentions of "above and beyond" in reviews', icon: '🌈', category: 'hospitality', criteria: { type: 'above_beyond_mentions', threshold: 5 }, is_active: true },
  
  // Business
  { code: 'anniversary_1', name: '1 Year Hosting', description: 'Host for 1 year', icon: '🎂', category: 'business', criteria: { type: 'years_hosting', threshold: 1 }, is_active: true },
  { code: 'anniversary_2', name: '2 Year Veteran', description: 'Host for 2 years', icon: '🎊', category: 'business', criteria: { type: 'years_hosting', threshold: 2 }, is_active: true },
  { code: 'anniversary_5', name: '5 Year Legend', description: 'Host for 5 years', icon: '💎', category: 'business', criteria: { type: 'years_hosting', threshold: 5 }, is_active: true },
  { code: 'multiple_listings', name: 'Property Manager', description: 'Manage 5 or more active listings', icon: '🏢', category: 'business', criteria: { type: 'listings', threshold: 5 }, is_active: true },
];

export class AchievementsService {
  /**
   * Initialize default achievements in database
   */
  async initializeAchievements() {
    for (const achievement of DEFAULT_ACHIEVEMENTS) {
      await prisma.$executeRaw`
        INSERT INTO achievements (code, name, description, icon, category, criteria, is_active)
        VALUES (${achievement.code}, ${achievement.name}, ${achievement.description}, 
                ${achievement.icon}, ${achievement.category}, ${JSON.stringify(achievement.criteria)}, ${achievement.is_active})
        ON CONFLICT (code) DO NOTHING
      `;
    }

    logger.info('Achievements initialized');
  }

  /**
   * Get all achievements
   */
  async getAllAchievements(): Promise<Achievement[]> {
    const achievements = await prisma.$queryRaw<Achievement[]>`
      SELECT * FROM achievements WHERE is_active = true ORDER BY category, (criteria->>'threshold')::int
    `;

    return achievements;
  }

  /**
   * Get user's achievements
   */
  async getUserAchievements(userId: number) {
    const earned = await prisma.$queryRaw<{ achievement_id: number; earned_at: Date }[]>`
      SELECT achievement_id, earned_at FROM user_achievements WHERE user_id = ${userId}
    `;

    const allAchievements = await this.getAllAchievements();

    return allAchievements.map(achievement => ({
      ...achievement,
      earned: earned.some(e => e.achievement_id === achievement.id),
      earnedAt: earned.find(e => e.achievement_id === achievement.id)?.earned_at || null,
    }));
  }

  /**
   * Check and award achievements for a user
   */
  async checkAndAwardAchievements(userId: number): Promise<string[]> {
    const stats = await this.getHostStats(userId);
    const earnedAchievements: string[] = [];

    // Get all achievements
    const achievements = await this.getAllAchievements();

    // Get already earned achievements
    const alreadyEarned = await prisma.$queryRaw<{ achievement_id: number }[]>`
      SELECT achievement_id FROM user_achievements WHERE user_id = ${userId}
    `;
    const earnedIds = alreadyEarned.map(e => e.achievement_id);

    for (const achievement of achievements) {
      if (earnedIds.includes(achievement.id!)) continue;

      const earned = await this.checkAchievement(achievement, stats, userId);

      if (earned) {
        await this.awardAchievement(userId, achievement.id!);
        earnedAchievements.push(achievement.code);
      }
    }

    if (earnedAchievements.length > 0) {
      logger.info(`User ${userId} earned achievements: ${earnedAchievements.join(', ')}`);
    }

    return earnedAchievements;
  }

  /**
   * Get host statistics for achievement checking
   */
  private async getHostStats(userId: number): Promise<HostStats> {
    // Get user with related data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        Room: {
          include: {
            Booking: { where: { status: { in: ['checked_out', 'checked_in'] } } },
            Review: true,
          },
        },
      },
    });

    const rooms = user?.Room || [];
    const allBookings = rooms.flatMap(r => r.Booking || []);
    const allReviews = rooms.flatMap(r => r.Review || []);

    // Calculate stats
    const totalBookings = allBookings.length;
    const totalGuests = allBookings.reduce((sum, b) => sum + (b as any).guests || 1, 0);
    
    const avgRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0;

    const totalReviews = allReviews.length;

    // Calculate cancellation rate
    const cancelledBookings = await prisma.booking.count({
      where: {
        Room: { owner_id: userId },
        status: 'cancelled',
      },
    });
    const totalBookingRequests = totalBookings + cancelledBookings;
    const cancellationRate = totalBookingRequests > 0 ? (cancelledBookings / totalBookingRequests) * 100 : 0;

    // Calculate response rate (simplified - in production, track message response times)
    const responseRate = 95; // Default to 95% for now

    // Calculate on-time check-in rate (simplified)
    const onTimeCheckinRate = 98; // Default for now

    // Years hosting
    const yearsHosting = user?.createdAt
      ? Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (365 * 24 * 60 * 60 * 1000))
      : 0;

    return {
      totalBookings,
      totalGuests,
      avgRating,
      totalReviews,
      responseRate,
      cancellationRate,
      onTimeCheckinRate,
      yearsHosting,
    };
  }

  /**
   * Check if a specific achievement is earned
   */
  private async checkAchievement(achievement: Achievement, stats: HostStats, userId: number): Promise<boolean> {
    const { type, threshold } = achievement.criteria;

    switch (type) {
      case 'bookings':
        return stats.totalBookings >= threshold;

      case 'reviews':
        return stats.totalReviews >= threshold;

      case 'five_star_streak':
        // Check last N reviews for 5-star rating
        const recentReviews = await prisma.review.findMany({
          where: { Room: { owner_id: userId }, rating: 5 },
          orderBy: { created_at: 'desc' },
          take: threshold,
        });
        return recentReviews.length >= threshold;

      case 'no_cancellations':
        return stats.cancellationRate === 0;

      case 'response_rate':
        return stats.responseRate >= threshold;

      case 'on_time_checkin':
        return stats.onTimeCheckinRate >= threshold;

      case 'superhost':
        return await this.checkSuperhostStatus(userId, stats);

      case 'guest_favorite':
        const guestFavorite = await prisma.room.count({
          where: { owner_id: userId, is_spotlight: true },
        });
        return guestFavorite > 0;

      case 'above_beyond_mentions':
        const mentions = await prisma.$queryRaw<[{ count: number }]>`
          SELECT COUNT(*) FROM reviews r
          JOIN rooms rm ON r.room_id = rm.id
          WHERE rm.owner_id = ${userId}
          AND LOWER(r.comment) LIKE '%above and beyond%'
        `;
        return mentions[0].count >= threshold;

      case 'years_hosting':
        return stats.yearsHosting >= threshold;

      case 'listings':
        const activeListings = await prisma.room.count({
          where: { owner_id: userId, is_active: true, is_published: true },
        });
        return activeListings >= threshold;

      default:
        return false;
    }
  }

  /**
   * Check Superhost status
   */
  private async checkSuperhostStatus(userId: number, stats: HostStats): Promise<boolean> {
    return (
      stats.totalBookings >= 10 &&
      stats.avgRating >= 4.8 &&
      stats.cancellationRate <= 1 &&
      stats.responseRate >= 90
    );
  }

  /**
   * Award achievement to user
   */
  private async awardAchievement(userId: number, achievementId: number) {
    await prisma.$executeRaw`
      INSERT INTO user_achievements (user_id, achievement_id, earned_at)
      VALUES (${userId}, ${achievementId}, NOW())
      ON CONFLICT DO NOTHING
    `;

    // Get achievement details for notification
    const achievement = await prisma.$queryRaw<Achievement[]>`
      SELECT * FROM achievements WHERE id = ${achievementId}
    `;

    if (achievement[0]) {
      // Notify user
      await prisma.notification.create({
        data: {
          user_id: userId,
          type: 'achievement_earned',
          title: `Achievement Unlocked: ${achievement[0].name}`,
          message: `${achievement[0].icon} ${achievement[0].description}`,
          redirect_url: '/profile/achievements',
        },
      });

      // Update superhost status if applicable
      if (achievement[0].code === 'superhost') {
        await prisma.user.update({
          where: { id: userId },
          data: { is_superhost: true },
        });
      }
    }
  }

  /**
   * Get user's achievement progress
   */
  async getAchievementProgress(userId: number) {
    const stats = await this.getHostStats(userId);
    const achievements = await this.getAllAchievements();
    const earned = await this.getUserAchievements(userId);

    return achievements.map(achievement => {
      const progress = this.calculateProgress(achievement, stats, userId);
      const isEarned = earned.find(e => e.code === achievement.code)?.earned || false;

      return {
        ...achievement,
        earned: isEarned,
        progress,
        remaining: Math.max(0, achievement.criteria.threshold - progress),
      };
    });
  }

  /**
   * Calculate progress towards an achievement
   */
  private calculateProgress(achievement: Achievement, stats: HostStats, userId: number): number {
    const { type } = achievement.criteria;

    switch (type) {
      case 'bookings':
        return stats.totalBookings;
      case 'reviews':
        return stats.totalReviews;
      case 'years_hosting':
        return stats.yearsHosting;
      case 'response_rate':
        return stats.responseRate;
      case 'on_time_checkin':
        return stats.onTimeCheckinRate;
      default:
        return 0;
    }
  }

  /**
   * Get leaderboard for top hosts
   */
  async getLeaderboard(category: 'bookings' | 'reviews' | 'rating', limit: number = 10) {
    let orderBy: string;
    
    switch (category) {
      case 'bookings':
        orderBy = 'booking_count DESC';
        break;
      case 'reviews':
        orderBy = 'review_count DESC';
        break;
      case 'rating':
        orderBy = 'avg_rating DESC NULLS LAST';
        break;
      default:
        orderBy = 'booking_count DESC';
    }

    const leaderboard = await prisma.$queryRaw<{
      user_id: number;
      name: string;
      profile_picture_url: string;
      is_superhost: boolean;
      booking_count: number;
      review_count: number;
      avg_rating: number;
    }[]>`
      SELECT 
        u.id as user_id,
        u.name,
        u.profile_picture_url,
        u.is_superhost,
        COUNT(DISTINCT b.id) as booking_count,
        COUNT(DISTINCT r.id) as review_count,
        COALESCE(AVG(r.rating), 0) as avg_rating
      FROM users u
      LEFT JOIN rooms rm ON rm.owner_id = u.id
      LEFT JOIN bookings b ON b.room_id = rm.id AND b.status = 'checked_out'
      LEFT JOIN reviews r ON r.room_id = rm.id
      WHERE u.role = 'HOST' AND u.is_active = true
      GROUP BY u.id
      ORDER BY ${prisma.$queryRawUnsafe(orderBy)}
      LIMIT ${limit}
    `;

    return leaderboard;
  }

  /**
   * Get achievement badge image URL
   */
  getAchievementBadgeUrl(code: string): string {
    // In production, this would return actual badge images
    return `/badges/${code}.png`;
  }

  /**
   * Get host profile with achievements summary
   */
  async getHostProfileWithAchievements(hostId: number) {
    const user = await prisma.user.findUnique({
      where: { id: hostId },
      select: {
        id: true,
        name: true,
        profile_picture_url: true,
        is_superhost: true,
        is_verified: true,
        trust_score: true,
        createdAt: true,
        business_name: true,
      },
    });

    if (!user) {
      throw new Error('Host not found');
    }

    const achievements = await this.getUserAchievements(hostId);
    const stats = await this.getHostStats(hostId);
    const earnedCount = achievements.filter(a => a.earned).length;

    return {
      ...user,
      yearsHosting: stats.yearsHosting,
      totalBookings: stats.totalBookings,
      avgRating: stats.avgRating,
      totalReviews: stats.totalReviews,
      achievements: {
        earned: earnedCount,
        total: achievements.length,
        recent: achievements.filter(a => a.earned).slice(-3),
      },
      badges: achievements
        .filter(a => a.earned)
        .map(a => ({ icon: a.icon, name: a.name, code: a.code })),
    };
  }
}

const achievementsService = new AchievementsService();
export default achievementsService;