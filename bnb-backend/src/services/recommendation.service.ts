import prisma from '../config/db.js';
import logger from '../utils/logger.js';

export class RecommendationService {
  /**
   * Generates personalized next-stay offers for a user based on their history.
   */
  static async generatePersonalizedOffers(userId: number) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          bookings: {
            where: { status: 'checked_out' },
            include: { room: true }
          }
        }
      });

      if (!user || user.bookings.length === 0) return [];

      // Analyze preferred outcomes
      const outcomePreferences: Record<string, number> = {};
      user.bookings.forEach(booking => {
        if (booking.room?.outcomes) {
          const outcomes = booking.room.outcomes as Record<string, number>;
          Object.keys(outcomes).forEach(o => {
            outcomePreferences[o] = (outcomePreferences[o] || 0) + outcomes[o];
          });
        }
      });

      // Find top outcome
      const topOutcome = Object.entries(outcomePreferences)
        .sort((a, b) => b[1] - a[1])[0]?.[0];

      if (!topOutcome) return [];

      // Find rooms with that top outcome that the user hasn't stayed in
      const recommendations = await prisma.room.findMany({
        where: {
          is_published: true,
          is_active: true,
          outcomes: {
            path: [topOutcome],
            gt: 3
          },
          bookings: {
            none: { user_id: userId }
          }
        },
        take: 3,
        include: { images: true }
      });

      // Create special offers for these recommendations
      const offers = recommendations.map(room => ({
        room_id: room.id,
        name: room.name,
        image: room.images[0]?.image_url,
        discount: 15, // Special 15% loyalty discount
        reason: `Since you love ${topOutcome.replace('_', ' ')} stays...`,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }));

      return offers;
    } catch (error: any) {
      logger.error(`Offer Generation Error: ${error.message}`);
      return [];
    }
  }

  /**
   * Creates an itinerary for a booking based on the property's outcome profile.
   */
  static async generateSmartItinerary(bookingId: number) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { room: true }
    });

    if (!booking || !booking.room) return null;

    const outcomes = booking.room.outcomes as Record<string, number> || {};
    const plan: any[] = [];

    // Day 1: Arrival & Context
    plan.push({
      day: 1,
      activities: [
        { time: '15:00', activity: 'Seamless Self Check-in', location: booking.room.address },
        { time: '19:00', activity: 'Local Cuisine Exploration', description: 'Recommended by your host for authentic flavor.' }
      ]
    });

    // Day 2: Outcome-focused activity
    if (outcomes['remote_work'] > 3) {
      plan.push({
        day: 2,
        activities: [
          { time: '09:00', activity: 'High-Focus Work Session', description: 'Utilizing the dedicated ergonomic workspace.' },
          { time: '17:00', activity: 'Sunset Network Mixer', location: 'Nearby Co-working Lounge' }
        ]
      });
    } else if (outcomes['wellness'] > 3) {
      plan.push({
        day: 2,
        activities: [
          { time: '08:00', activity: 'Guided Meditation & Yoga', location: 'Garden Terrace' },
          { time: '14:00', activity: 'Thermal Spa Treatment', description: 'Pre-booked wellness session.' }
        ]
      });
    } else {
        plan.push({
            day: 2,
            activities: [
              { time: '10:00', activity: 'Neighborhood Discovery', description: 'Walkable sights and hidden gems.' }
            ]
          });
    }

    const itinerary = await prisma.itinerary.upsert({
      where: { booking_id: bookingId },
      update: { plan },
      create: {
        booking_id: bookingId,
        user_id: booking.user_id,
        plan
      }
    });

    return itinerary;
  }
}
