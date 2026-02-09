import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { BookingStatus } from '@prisma/client';

export class RecommendationService {
  /**
   * Generates personalized next-stay offers for a user based on their history.
   */
  static async generatePersonalizedOffers(userId: number) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          Booking: {
            where: { status: BookingStatus.checked_out },
            include: { Room: true }
          }
        }
      });

      if (!user || user.Booking.length === 0) return [];

      // Analyze preferred outcomes
      const outcomePreferences: Record<string, number> = {};
      user.Booking.forEach(booking => {
        if (booking.Room?.outcomes) {
          const outcomes = booking.Room.outcomes as Record<string, number>;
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
          Booking: {
            none: { user_id: userId }
          }
        },
        take: 3,
        include: { RoomImage: true }
      });

      // Create special offers for these recommendations
      const offers = recommendations.map(room => ({
        room_id: room.id,
        name: room.name,
        image: room.RoomImage[0]?.image_url,
        discount: 15, // Special 15% loyalty discount
        reason: `Since you love ${topOutcome.replace(/_/g, ' ')} stays...`,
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
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { Room: true }
      });

      if (!booking || !booking.Room) return null;
      const room = booking.Room;
      const outcomes = (room.outcomes as Record<string, number>) || {};
      const plan: any[] = [];

      // Day 1: Arrival & Context
      plan.push({
        day: 1,
        activities: [
          { time: '15:00', activity: 'Seamless Self Check-in', location: room.address || 'Property' },
          { time: '19:00', activity: 'Local Cuisine Exploration', description: 'Recommended by your host for authentic flavor.' }
        ]
      });

      // Day 2: Outcome-focused activity
      if (outcomes['remote_work'] && outcomes['remote_work'] > 3) {
        plan.push({
          day: 2,
          activities: [
            { time: '09:00', activity: 'High-Focus Work Session', description: 'Utilizing the dedicated ergonomic workspace.' },
            { time: '17:00', activity: 'Sunset Network Mixer', location: 'Nearby Co-working Lounge' }
          ]
        });
      } else if (outcomes['wellness'] && outcomes['wellness'] > 3) {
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
        update: {
          plan,
          updated_at: new Date()
        },
        create: {
          booking_id: bookingId,
          user_id: booking.user_id,
          plan,
          updated_at: new Date()
        }
      });

      return itinerary;
    } catch (error: any) {
      logger.error(`Itinerary Generation Error: ${error.message}`);
      return null;
    }
  }
}
