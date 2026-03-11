/**
 * Smart Pricing AI Service
 * Provides demand-based pricing suggestions with transparent explanations
 */

import prisma from '../config/db.js';
import logger from '../utils/logger.js';

interface PricingFactor {
  type: 'demand' | 'event' | 'weekend' | 'season' | 'competition' | 'history';
  impact: number; // Percentage adjustment
  description: string;
}

interface PricingSuggestion {
  suggestedPrice: number;
  basePrice: number;
  minPrice: number;
  maxPrice: number;
  factors: PricingFactor[];
  confidence: number;
  currency: string;
  explanation: string;
}

interface MarketData {
  avgLocalPrice: number;
  demandLevel: 'low' | 'medium' | 'high' | 'peak';
  occupancyRate: number;
  upcomingEvents: EventImpact[];
}

interface EventImpact {
  name: string;
  startDate: Date;
  endDate: Date;
  demandMultiplier: number;
  type: string;
}

// Seasonal multipliers by month (Northern Hemisphere defaults)
const SEASONAL_MULTIPLIERS: Record<number, number> = {
  1: 0.85,   // January - post-holiday slump
  2: 0.90,   // February
  3: 0.95,   // March - spring awakening
  4: 1.05,   // April - spring break
  5: 1.10,   // May - pleasant weather
  6: 1.25,   // June - summer starts
  7: 1.35,   // July - peak summer
  8: 1.30,   // August - summer continues
  9: 1.10,   // September - shoulder season
  10: 1.05,  // October - fall colors
  11: 1.00,  // November - pre-holiday
  12: 1.40,  // December - holiday season
};

// Day of week multipliers
const DOW_MULTIPLIERS: Record<number, number> = {
  0: 1.15, // Sunday
  1: 0.90, // Monday
  2: 0.85, // Tuesday
  3: 0.85, // Wednesday
  4: 0.95, // Thursday
  5: 1.20, // Friday
  6: 1.25, // Saturday
};

export class SmartPricingService {
  /**
   * Get pricing suggestion for a room on specific dates
   */
  async getPricingSuggestion(
    roomId: number,
    checkIn: Date,
    checkOut: Date,
    userId?: number
  ): Promise<PricingSuggestion> {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        Booking: {
          where: {
            status: { in: ['confirmed', 'checked_in', 'checked_out'] },
            check_in: {
              gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // Last year
            },
          },
        },
        RoomService: true,
        users: true,
      },
    });

    if (!room) {
      throw new Error('Room not found');
    }

    const basePrice = room.base_price || room.price_per_night;
    const minPrice = room.min_price || Math.floor(basePrice * 0.7);
    const maxPrice = room.max_price || Math.floor(basePrice * 2);
    const factors: PricingFactor[] = [];

    // 1. Analyze seasonal demand
    const seasonalFactor = this.calculateSeasonalFactor(checkIn, checkOut);
    if (seasonalFactor.impact !== 0) {
      factors.push(seasonalFactor);
    }

    // 2. Analyze weekend vs weekday
    const weekendFactor = this.calculateWeekendFactor(checkIn, checkOut);
    if (weekendFactor.impact !== 0) {
      factors.push(weekendFactor);
    }

    // 3. Check for local events
    const eventFactors = await this.calculateEventFactors(room.location || room.address || '', checkIn, checkOut);
    factors.push(...eventFactors);

    // 4. Analyze market competition
    const competitionFactor = await this.calculateCompetitionFactor(room);
    if (competitionFactor.impact !== 0) {
      factors.push(competitionFactor);
    }

    // 5. Analyze booking history for demand patterns
    const historyFactor = this.calculateHistoryFactor(room.Booking || [], checkIn);
    if (historyFactor.impact !== 0) {
      factors.push(historyFactor);
    }

    // 6. Calculate days until check-in (early bird / last minute)
    const urgencyFactor = this.calculateUrgencyFactor(checkIn);
    if (urgencyFactor.impact !== 0) {
      factors.push(urgencyFactor);
    }

    // Calculate final price
    let adjustedPrice = basePrice;
    for (const factor of factors) {
      adjustedPrice *= (1 + factor.impact / 100);
    }

    // Clamp to min/max
    const suggestedPrice = Math.max(minPrice, Math.min(maxPrice, Math.round(adjustedPrice)));

    // Calculate confidence based on data availability
    const confidence = this.calculateConfidence(room, factors);

    // Generate explanation
    const explanation = this.generateExplanation(factors, suggestedPrice, basePrice);

    return {
      suggestedPrice,
      basePrice,
      minPrice,
      maxPrice,
      factors,
      confidence,
      currency: room.currency,
      explanation,
    };
  }

  /**
   * Get market data for a location
   */
  async getMarketData(location: string, checkIn: Date, checkOut: Date): Promise<MarketData> {
    // Find similar rooms in the area
    const nearbyRooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        OR: [
          { location: { contains: location, mode: 'insensitive' } },
          { address: { contains: location, mode: 'insensitive' } },
        ],
      },
      select: {
        price_per_night: true,
        avg_rating: true,
        Booking: {
          where: {
            status: { in: ['confirmed', 'checked_in'] },
            check_in: { gte: checkIn, lt: checkOut },
          },
        },
      },
    });

    const avgLocalPrice = nearbyRooms.length > 0
      ? nearbyRooms.reduce((sum, r) => sum + r.price_per_night, 0) / nearbyRooms.length
      : 100;

    // Calculate occupancy rate
    const totalPossibleBookings = nearbyRooms.length * this.getNightsInRange(checkIn, checkOut);
    const actualBookings = nearbyRooms.reduce((sum, r) => sum + r.Booking.length, 0);
    const occupancyRate = totalPossibleBookings > 0 ? (actualBookings / totalPossibleBookings) * 100 : 50;

    // Determine demand level
    let demandLevel: MarketData['demandLevel'];
    if (occupancyRate >= 90) demandLevel = 'peak';
    else if (occupancyRate >= 70) demandLevel = 'high';
    else if (occupancyRate >= 40) demandLevel = 'medium';
    else demandLevel = 'low';

    // Check for events (would integrate with event APIs in production)
    const upcomingEvents = await this.getUpcomingEvents(location, checkIn, checkOut);

    return {
      avgLocalPrice,
      demandLevel,
      occupancyRate,
      upcomingEvents,
    };
  }

  /**
   * Set host price override
   */
  async setPriceOverride(roomId: number, userId: number, price: number, reason?: string) {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      select: { owner_id: true },
    });

    if (!room || room.owner_id !== userId) {
      throw new Error('Unauthorized');
    }

    await prisma.room.update({
      where: { id: roomId },
      data: {
        price_per_night: price,
      },
    });

    logger.info(`Price override set for room ${roomId}: ${price} by user ${userId}`);

    return { success: true, newPrice: price };
  }

  /**
   * Enable/disable smart pricing for a room
   */
  async toggleSmartPricing(roomId: number, userId: number, enabled: boolean) {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      select: { owner_id: true },
    });

    if (!room || room.owner_id !== userId) {
      throw new Error('Unauthorized');
    }

    return prisma.room.update({
      where: { id: roomId },
      data: { smart_pricing_enabled: enabled },
    });
  }

  /**
   * Apply smart pricing automatically to all enabled rooms
   */
  async applyAutomaticPricing() {
    const rooms = await prisma.room.findMany({
      where: {
        smart_pricing_enabled: true,
        is_active: true,
        is_published: true,
      },
    });

    const results = [];
    const today = new Date();
    
    for (const room of rooms) {
      try {
        // Get pricing for the next 30 days
        const checkIn = new Date(today);
        const checkOut = new Date(today);
        checkOut.setDate(checkOut.getDate() + 30);

        const suggestion = await this.getPricingSuggestion(room.id, checkIn, checkOut);

        // Only update if difference is significant (>5%)
        const priceDiff = Math.abs(suggestion.suggestedPrice - room.price_per_night) / room.price_per_night;
        
        if (priceDiff > 0.05) {
          await prisma.room.update({
            where: { id: room.id },
            data: { price_per_night: suggestion.suggestedPrice },
          });
          
          results.push({
            roomId: room.id,
            oldPrice: room.price_per_night,
            newPrice: suggestion.suggestedPrice,
            factors: suggestion.factors,
          });
        }
      } catch (error: any) {
        logger.error(`Failed to apply smart pricing for room ${room.id}: ${error.message}`);
      }
    }

    logger.info(`Applied automatic pricing to ${results.length} rooms`);
    return results;
  }

  // Private helper methods

  private calculateSeasonalFactor(checkIn: Date, checkOut: Date): PricingFactor {
    const avgMonth = this.getAverageMonth(checkIn, checkOut);
    const multiplier = SEASONAL_MULTIPLIERS[avgMonth] || 1;
    const impact = Math.round((multiplier - 1) * 100);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];

    return {
      type: 'season',
      impact,
      description: impact > 0
        ? `${monthNames[avgMonth - 1]} is peak travel season with higher demand`
        : impact < 0
        ? `${monthNames[avgMonth - 1]} typically has lower travel demand`
        : 'Standard seasonal pricing applies',
    };
  }

  private calculateWeekendFactor(checkIn: Date, checkOut: Date): PricingFactor {
    const nights = this.getNightsInRange(checkIn, checkOut);
    let weekendNights = 0;

    const current = new Date(checkIn);
    while (current < checkOut) {
      const dow = current.getDay();
      if (dow === 5 || dow === 6 || dow === 0) { // Fri, Sat, Sun
        weekendNights++;
      }
      current.setDate(current.getDate() + 1);
    }

    const weekendRatio = weekendNights / nights;
    const avgMultiplier = 1 + (weekendRatio * 0.15); // Up to 15% increase for all-weekend stays
    const impact = Math.round((avgMultiplier - 1) * 100);

    return {
      type: 'weekend',
      impact,
      description: weekendRatio > 0.7
        ? 'Your stay includes mostly weekend nights which are in higher demand'
        : weekendRatio > 0.3
        ? 'Your stay includes some weekend nights with premium rates'
        : 'Weekday rates apply for your stay',
    };
  }

  private async calculateEventFactors(location: string, checkIn: Date, checkOut: Date): Promise<PricingFactor[]> {
    const factors: PricingFactor[] = [];

    // In production, this would integrate with event APIs (Eventbrite, Ticketmaster, etc.)
    // For now, we check our pricing_events table
    const events = await prisma.$queryRaw<EventImpact[]>`
      SELECT * FROM pricing_events
      WHERE location ILIKE ${`%${location}%`}
      AND start_date <= ${checkOut}
      AND end_date >= ${checkIn}
    `;

    for (const event of events) {
      const impact = Math.round((event.demand_multiplier - 1) * 100);
      factors.push({
        type: 'event',
        impact,
        description: `${event.event_name} is happening during your stay, increasing demand`,
      });
    }

    return factors;
  }

  private async calculateCompetitionFactor(room: any): Promise<PricingFactor> {
    const location = room.location || room.address;
    if (!location) {
      return { type: 'competition', impact: 0, description: 'Unable to analyze local market' };
    }

    // Find similar properties
    const competitors = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { not: room.id },
        OR: [
          { location: { contains: location.split(',')[0], mode: 'insensitive' } },
          { address: { contains: location.split(',')[0], mode: 'insensitive' } },
        ],
      },
      select: {
        price_per_night: true,
        avg_rating: true,
        capacity: true,
        bedrooms: true,
      },
    });

    if (competitors.length === 0) {
      return { type: 'competition', impact: 0, description: 'Limited competition data available' };
    }

    const avgPrice = competitors.reduce((sum, c) => sum + c.price_per_night, 0) / competitors.length;
    const priceDiff = ((room.price_per_night - avgPrice) / avgPrice) * 100;

    // If we're significantly under market, suggest increase
    let impact = 0;
    let description = '';

    if (priceDiff < -20) {
      impact = Math.min(15, Math.abs(priceDiff) / 3); // Suggest up to 15% increase
      description = `Your price is ${Math.abs(priceDiff).toFixed(0)}% below market average. Consider increasing.`;
    } else if (priceDiff > 20) {
      impact = Math.max(-10, -priceDiff / 5); // Suggest up to 10% decrease
      description = `Your price is ${priceDiff.toFixed(0)}% above market average. Consider a slight reduction.`;
    } else {
      description = 'Your pricing is competitive with similar properties in the area.';
    }

    return { type: 'competition', impact: Math.round(impact), description };
  }

  private calculateHistoryFactor(bookings: any[], checkIn: Date): PricingFactor {
    if (bookings.length === 0) {
      return { type: 'history', impact: 0, description: 'No historical data available yet' };
    }

    // Analyze bookings for the same period in previous years
    const checkInMonth = checkIn.getMonth();
    const samePeriodBookings = bookings.filter(b => {
      const bookingMonth = new Date(b.check_in).getMonth();
      return bookingMonth === checkInMonth;
    });

    const occupancyRate = samePeriodBookings.length / 30; // Rough monthly occupancy

    let impact = 0;
    let description = '';

    if (occupancyRate > 0.8) {
      impact = 15;
      description = 'This period historically has very high demand for your property';
    } else if (occupancyRate > 0.5) {
      impact = 5;
      description = 'This period has shown moderate demand for your property';
    } else if (occupancyRate < 0.2) {
      impact = -10;
      description = 'This period historically has lower demand. Consider promotions.';
    } else {
      description = 'Historical data shows standard demand for this period';
    }

    return { type: 'history', impact, description };
  }

  private calculateUrgencyFactor(checkIn: Date): PricingFactor {
    const daysUntilCheckIn = Math.ceil((checkIn.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    let impact = 0;
    let description = '';

    if (daysUntilCheckIn < 3) {
      impact = 10;
      description = 'Last-minute booking premium applies';
    } else if (daysUntilCheckIn < 7) {
      impact = 5;
      description = 'Short-notice booking - slight premium';
    } else if (daysUntilCheckIn > 60) {
      impact = -5;
      description = 'Early bird discount available for advance booking';
    } else {
      description = 'Standard booking window pricing';
    }

    return { type: 'demand', impact, description };
  }

  private calculateConfidence(room: any, factors: PricingFactor[]): number {
    let confidence = 50; // Base confidence

    // More historical data = higher confidence
    if (room.Booking && room.Booking.length > 10) confidence += 20;
    else if (room.Booking && room.Booking.length > 5) confidence += 10;

    // More factors = higher confidence
    confidence += Math.min(20, factors.length * 5);

    // Verified host = higher confidence
    if (room.users?.is_verified) confidence += 10;

    return Math.min(95, Math.max(30, confidence));
  }

  private generateExplanation(factors: PricingFactor[], suggestedPrice: number, basePrice: number): string {
    const priceDiff = ((suggestedPrice - basePrice) / basePrice) * 100;
    
    if (Math.abs(priceDiff) < 5) {
      return `Our AI recommends maintaining your base price of $${basePrice}. Market conditions are stable and your current pricing is competitive.`;
    }

    const positiveFactors = factors.filter(f => f.impact > 0);
    const negativeFactors = factors.filter(f => f.impact < 0);

    let explanation = `Based on our analysis of ${factors.length} factors, we suggest a price of $${suggestedPrice} `;

    if (priceDiff > 0) {
      explanation += `(${Math.round(priceDiff)}% above your base price). `;
      if (positiveFactors.length > 0) {
        explanation += `Key drivers: ${positiveFactors.map(f => f.description.toLowerCase()).join(', ')}.`;
      }
    } else {
      explanation += `(${Math.abs(Math.round(priceDiff))}% below your base price). `;
      if (negativeFactors.length > 0) {
        explanation += `This is due to: ${negativeFactors.map(f => f.description.toLowerCase()).join(', ')}.`;
      }
    }

    return explanation;
  }

  private getAverageMonth(checkIn: Date, checkOut: Date): number {
    const months: number[] = [];
    const current = new Date(checkIn);
    
    while (current < checkOut) {
      months.push(current.getMonth() + 1);
      current.setDate(current.getDate() + 1);
    }

    const avg = months.reduce((sum, m) => sum + m, 0) / months.length;
    return Math.round(avg);
  }

  private getNightsInRange(checkIn: Date, checkOut: Date): number {
    return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  }

  private async getUpcomingEvents(location: string, checkIn: Date, checkOut: Date): Promise<EventImpact[]> {
    // In production, integrate with event APIs
    // For now, return from database if exists
    try {
      const events = await prisma.$queryRaw<EventImpact[]>`
        SELECT * FROM pricing_events
        WHERE location ILIKE ${`%${location}%`}
        AND start_date <= ${checkOut}
        AND end_date >= ${checkIn}
      `;
      return events;
    } catch {
      return [];
    }
  }
}

const smartPricingService = new SmartPricingService();
export default smartPricingService;