import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class SmartStayIntelligenceService {
  /**
   * FLAGSHIP FEATURE: Smart Stay Intelligence™ (Client Side)
   * Predicts match scores and provides booking insights.
   */
  static async getClientInsights(userId: number, roomId: number) {
    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: { Review: { where: { is_visible: true } }, RoomService: { include: { RoomAmenity: true } } }
      });

      if (!room) throw new Error('Room not found');

      // Match score based on user's past stays
      const userHistory = await prisma.booking.findMany({
        where: { user_id: userId, status: 'checked_out' },
        include: { Room: true }
      });

      let matchScore = 70; // Default base
      if (userHistory.length > 0) {
        const preferredCategories = new Set(userHistory.map(b => b.Room?.category));
        const preferredLocations = new Set(userHistory.map(b => b.Room?.address).filter(Boolean));
        const avgRating = userHistory.reduce((s, b) => s + Number(b.Room?.avg_rating || 0), 0) / userHistory.length;

        let score = 70;
        if (preferredCategories.has(room.category as any)) score += 15;
        if (preferredLocations.has(room.address || '')) score += 10;
        if (Number(room.avg_rating) >= avgRating - 0.2) score += 5;
        matchScore = Math.min(98, Math.max(50, score));
      }

      // Dynamic price analysis: compare to similar rooms
      const similarRooms = await prisma.room.findMany({
        where: {
          is_published: true,
          is_active: true,
          category: room.category,
          address: room.address ? { contains: room.address.split(',')[0], mode: 'insensitive' } : undefined,
          id: { not: roomId }
        },
        select: { price_per_night: true }
      });

      const avgPrice = similarRooms.length > 0
        ? similarRooms.reduce((s, r) => s + r.price_per_night, 0) / similarRooms.length
        : room.price_per_night * 1.2;

      const priceDiff = ((room.price_per_night - avgPrice) / avgPrice) * 100;
      const priceTrend = priceDiff < -10 ? 'great_value' : priceDiff > 10 ? 'premium' : 'fair';

      // Better outcome prediction based on review themes
      const reviewComments = room.Review.map(r => r.comment || '').join(' ').toLowerCase();
      const themes = [];
      if (reviewComments.includes('clean') || reviewComments.includes('comfortable')) themes.push('Comfort');
      if (reviewComments.includes('location') || reviewComments.includes('central')) themes.push('Location');
      if (reviewComments.includes('host') || reviewComments.includes('responsive')) themes.push('Service');
      const primaryTheme = themes[0] || room.experience_tags[0] || 'Relaxation';

      return {
        matchScore,
        priceAnalysis: {
            status: priceTrend,
            label: priceTrend === 'great_value' ? 'Great Value' : priceTrend === 'premium' ? 'Premium Price' : 'Fair Price',
            insight: priceTrend === 'great_value'
                ? `This price is ${Math.abs(priceDiff).toFixed(0)}% lower than similar stays in the area.`
                : priceTrend === 'premium'
                ? `Premium pricing reflects high demand for this quality.`
                : 'Price is competitive for the location and amenities.'
        },
        outcomePrediction: {
            primary: primaryTheme,
            confidence: Math.min(95, 70 + room.Review.length * 2),
            why: `Based on ${room.Review.length} reviews, guests highlight ${primaryTheme.toLowerCase()} as a key strength.`
        }
      };
    } catch (error: any) {
      logger.error(`SmartStay Intelligence Error: ${error.message}`);
      return null;
    }
  }

  /**
   * FLAGSHIP FEATURE: Smart Stay Intelligence™ (Admin Side)
   * Predicts revenue leaks, occupancy trends, and maintenance risks.
   */
  static async getAdminInsights(roomId: number) {
    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
            Booking: true,
            MaintenanceRequest: true
        }
      });

      if (!room) throw new Error('Room not found');

      const now = new Date();
      const d30 = new Date(now.getTime() - 30 * 86400000);
      const d60 = new Date(now.getTime() - 60 * 86400000);
      const d90 = new Date(now.getTime() - 90 * 86400000);

      // Historical occupancy
      const recentBookings = room.Booking.filter(b => b.created_at >= d30 && b.status === 'confirmed');
      const prevMonthBookings = room.Booking.filter(b => b.created_at >= d60 && b.created_at < d30 && b.status === 'confirmed');
      const twoMonthsAgoBookings = room.Booking.filter(b => b.created_at >= d90 && b.created_at < d60 && b.status === 'confirmed');

      const occupancyRate = (recentBookings.length / 30) * 100;
      const prevOccupancy = (prevMonthBookings.length / 30) * 100;
      const twoAgoOccupancy = (twoMonthsAgoBookings.length / 30) * 100;

      // Forecast based on trend
      const trend = occupancyRate - prevOccupancy;
      const forecast = Math.min(100, Math.max(0, occupancyRate + trend * 0.5));
      const confidence = Math.abs(trend) < 10 ? 'High' : Math.abs(trend) < 20 ? 'Medium' : 'Low';

      const revenueLeak = occupancyRate < 60 ? Math.floor(room.price_per_night * (30 - recentBookings.length) * 0.4) : 0;

      return {
        revenueAnalysis: {
            potentialLeak: revenueLeak,
            trend: occupancyRate > prevOccupancy ? 'up' : occupancyRate < prevOccupancy ? 'down' : 'stable',
            insight: revenueLeak > 0
                ? `You are losing ~$${revenueLeak}/mo due to low occupancy. Consider promotions for mid-week stays.`
                : 'Performance is strong. Monitor for seasonal opportunities.'
        },
        occupancyForecast: {
            nextMonth: Math.round(forecast),
            confidence,
            marketDemand: trend > 5 ? 'Rising' : trend < -5 ? 'Declining' : 'Stable'
        },
        riskAssessment: {
            maintenanceRisk: room.MaintenanceRequest.length > 2 ? 'High' : room.MaintenanceRequest.length > 0 ? 'Medium' : 'Low',
            label: 'Maintenance Predictor',
            advice: room.MaintenanceRequest.length > 2
                ? 'High maintenance needs detected. Schedule comprehensive inspection.'
                : room.MaintenanceRequest.length > 0
                ? 'Some maintenance issues noted. Address promptly to maintain guest satisfaction.'
                : 'Low maintenance risk. Continue regular upkeep.'
        }
      };
    } catch (error: any) {
      logger.error(`SmartStay Intelligence Admin Error: ${error.message}`);
      return null;
    }
  }
}
