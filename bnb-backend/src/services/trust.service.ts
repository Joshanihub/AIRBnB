import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class TrustService {
  /**
   * Recalculates and updates the trust score for a user.
   * Factors:
   * - Verification status (+40)
   * - Review quality (avg rating * 10)
   * - Booking history (successful stays * 2)
   * - Dispute history (-20 per dispute)
   * - Account age (months * 1)
   */
  static async recalculateUserTrustScore(userId: number) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          Review: true,
          Booking: { where: { status: 'checked_out' } },
          SecurityTicket: true
        }
      });

      if (!user) return;

      let score = 0;

      // 1. Verification
      if (user.is_verified) score += 40;

      // 2. Review Quality
      if (user.Review && user.Review.length > 0) {
        const reviews = user.Review.reduce((acc: number, rev: any) => acc + rev.rating, 0) / user.Review.length;
        score += reviews * 10;
      }

      // 3. Booking History
      score += (user.Booking?.length || 0) * 2;

      // 4. Dispute History
      const disputes = user.SecurityTicket?.filter((t: any) => t.status === 'resolved_against_user').length || 0;
      score -= disputes * 20;

      // 5. Account Age
      const monthsActive = Math.floor((new Date().getTime() - new Date(user?.createdAt || new Date()).getTime()) / (1000 * 60 * 60 * 24 * 30));
      score += Math.min(monthsActive, 10); // Max 10 points for age

      // Normalize score (0 - 100)
      const finalScore = Math.max(0, Math.min(100, score));

      await prisma.user.update({
        where: { id: userId },
        data: { trust_score: finalScore }
      });

      logger.info(`Recalculated trust score for user ${userId}: ${finalScore}`);
    } catch (error: any) {
      logger.error(`Error recalculating trust score: ${error.message}`);
    }
  }

  static async getTrustDetails(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        trust_score: true,
        is_verified: true,
        identity_doc_type: true,
        createdAt: true,
        _count: {
          select: {
            Booking: { where: { status: 'checked_out' } },
            Review: true
          }
        }
      }
    });

    return {
        score: user?.trust_score || 0,
        badges: this.calculateBadges(user),
        factors: {
            verified: user?.is_verified,
            stays: user?._count.Booking || 0,
            reviews: user?._count.Review || 0,
            tenureMonths: Math.floor((new Date().getTime() - new Date(user?.createdAt || new Date()).getTime()) / (1000 * 60 * 60 * 24 * 30))
        }
    };
  }

  private static calculateBadges(user: any) {
      const badges: string[] = [];
      if (user?.is_verified) badges.push('Verified Identity');
      if (user?._count.bookings >= 10) badges.push('Frequent Traveler');
      if (user?.trust_score >= 90) badges.push('Top Tier Trust');
      return badges;
  }
}
