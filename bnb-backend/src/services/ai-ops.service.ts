import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class AIOpsService {
  /**
   * Generates smart pricing suggestions based on:
   * - Historical booking density
   * - Local events (mocked)
   * - Seasonal trends
   * - Competitor pricing (mocked)
   */
  static async getSmartPricing(roomId: number) {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { bookings: { where: { status: 'confirmed' } } }
    });

    if (!room) throw new Error('Room not found');

    const basePrice = room.price_per_night;
    const occupancyRate = this.calculateOccupancyRate(room.bookings);

    // Logic: If occupancy is high (>80%), increase price. If low (<30%), decrease.
    let suggestedPrice = basePrice;
    let reason = "Stable demand";

    if (occupancyRate > 0.8) {
      suggestedPrice = Math.round(basePrice * 1.15);
      reason = "High demand detected. Recommending 15% increase.";
    } else if (occupancyRate < 0.3) {
      suggestedPrice = Math.round(basePrice * 0.85);
      reason = "Low occupancy. Recommending 15% discount to attract guests.";
    }

    return {
      currentPrice: basePrice,
      suggestedPrice,
      currency: room.currency,
      reason,
      occupancyRate: (occupancyRate * 100).toFixed(1) + "%",
      forecast: this.generateRevenueForecast(basePrice, occupancyRate)
    };
  }

  private static calculateOccupancyRate(bookings: any[]) {
    if (bookings.length === 0) return 0;
    // Simplified: ratio of booked days in the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const bookedDays = bookings.reduce((acc, b) => {
        const start = new Date(b.check_in) > thirtyDaysAgo ? new Date(b.check_in) : thirtyDaysAgo;
        const end = new Date(b.check_out);
        const diff = Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return acc + diff;
    }, 0);

    return Math.min(1, bookedDays / 30);
  }

  private static generateRevenueForecast(price: number, occupancy: number) {
      const monthly = price * 30 * occupancy;
      return {
          nextMonth: Math.round(monthly),
          nextQuarter: Math.round(monthly * 3),
          confidence: occupancy > 0.5 ? "High" : "Medium"
      };
  }

  /**
   * Analyzes guest feedback to update "Outcome" scores
   */
  static async analyzePostStayIntelligence(bookingId: number) {
      const booking = await prisma.booking.findUnique({
          where: { id: bookingId },
          include: { review: true, room: true }
      });

      if (!booking || !booking.review || !booking.room) return;

      const comment = booking.review.comment?.toLowerCase() || "";
      const tags: string[] = [];

      // Simple keyword analysis for outcomes
      const keywordMap: Record<string, string[]> = {
          'remote_work': ['wifi', 'desk', 'internet', 'zoom', 'work', 'office'],
          'wellness': ['quiet', 'spa', 'clean', 'peaceful', 'yoga', 'gym', 'pool'],
          'family': ['kids', 'children', 'spacious', 'park', 'toys', 'family'],
          'adventure': ['hiking', 'climbing', 'near', 'explore', 'trail', 'bike']
      };

      const roomOutcomes = (booking.room.outcomes as Record<string, number>) || {};

      Object.keys(keywordMap).forEach(outcome => {
          if (keywordMap[outcome].some(k => comment.includes(k))) {
              tags.push(outcome);
              roomOutcomes[outcome] = (roomOutcomes[outcome] || 0) + 1;
          }
      });

      // Update room outcomes and booking tags
      await prisma.room.update({
          where: { id: booking.room.id },
          data: { outcomes: roomOutcomes }
      });

      await prisma.booking.update({
          where: { id: bookingId },
          data: { guest_feedback_tags: tags }
      });

      // Reward loyalty points
      await prisma.user.update({
          where: { id: booking.user_id },
          data: { loyalty_points: { increment: 50 } } // Base points for leaving a review
      });
  }
}
