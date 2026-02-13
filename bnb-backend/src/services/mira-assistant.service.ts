import { BookingStatus, PaymentStatus, Role } from '@prisma/client';
import prisma from '../config/db.js';

type SessionTurn = { role: 'user' | 'assistant'; content: string; at: number };

const sessionMemory = new Map<string, SessionTurn[]>();
const MAX_TURNS = 12;

type AssistantChatInput = {
  sessionId: string;
  userId: number;
  role: Role;
  message: string;
};

export class MiraAssistantService {
  private static pushMemory(sessionId: string, turn: SessionTurn) {
    const current = sessionMemory.get(sessionId) || [];
    current.push(turn);
    sessionMemory.set(sessionId, current.slice(-MAX_TURNS));
  }

  private static getMemory(sessionId: string) {
    return sessionMemory.get(sessionId) || [];
  }

  static async chat(input: AssistantChatInput) {
    const message = input.message.trim();
    if (!message) {
      return {
        reply: 'Please type a message so I can help.',
        suggestions: [],
        actions: [{ label: 'Browse stays', href: '/rooms' }],
        escalateToHuman: false
      };
    }

    this.pushMemory(input.sessionId, { role: 'user', content: message, at: Date.now() });
    const lower = message.toLowerCase();

    // Enhanced intent detection
    const intents = this.detectIntents(lower);

    if (input.role === Role.HOST && (intents.description || intents.listing)) {
      const generated = await this.generateHostListingDescription(input.userId, message);
      const reply = `Here is a listing draft you can use:\n\n${generated}`;
      this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
      await this.logInteraction(input.userId, 'AI_HOST_DESCRIPTION', { sessionId: input.sessionId, prompt: message });
      return {
        reply,
        suggestions: ['Ask for a shorter version', 'Ask for SEO-friendly title', 'Add more details'],
        actions: [{ label: 'Manage your homes', href: '/host/homes' }],
        escalateToHuman: false
      };
    }

    if (input.role === Role.SUPER_ADMIN && (intents.fraud || intents.forecast || intents.insights)) {
      const insights = await this.getAdminInsights(input.userId);
      const reply = `Platform summary:\n- Revenue (30d): ${insights.revenue30d}\n- Paid bookings (30d): ${insights.paidBookings30d}\n- Suspicious users flagged: ${insights.suspiciousUsers.length}\n- Forecast next 30d: ${insights.forecast30d}\n\nTop signals:\n${insights.signals.map(s => `- ${s}`).join('\n')}`;
      this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
      await this.logInteraction(input.userId, 'AI_ADMIN_INSIGHTS', { sessionId: input.sessionId });
      return {
        reply,
        suggestions: ['Show suspicious users', 'Show payment anomalies', 'View detailed reports'],
        actions: [
          { label: 'Open payments dashboard', href: '/super-admin/payments' },
          { label: 'Open audit logs', href: '/super-admin/audit-logs' }
        ],
        escalateToHuman: false,
        data: insights
      };
    }

    // Handle follow-up questions
    const memory = this.getMemory(input.sessionId);
    const lastAssistantMessage = memory.filter(m => m.role === 'assistant').pop();
    if (lastAssistantMessage && this.isFollowUpQuestion(lower, lastAssistantMessage.content)) {
      const followUpReply = this.generateFollowUpResponse(lower, lastAssistantMessage.content, input.userId);
      this.pushMemory(input.sessionId, { role: 'assistant', content: followUpReply, at: Date.now() });
      return {
        reply: followUpReply,
        suggestions: ['Tell me more', 'Show options', 'Start over'],
        actions: [{ label: 'Browse stays', href: '/rooms' }],
        escalateToHuman: false
      };
    }

    const recommendations = await this.searchContextualRooms(message, input.userId, intents);
    const hasEscalationIntent = intents.escalate;

    let reply: string;
    if (recommendations.length === 0) {
      reply = intents.location || intents.budget || intents.dates
        ? 'I searched but couldn\'t find exact matches. Let me show you some popular options in that area, or try adjusting your criteria.'
        : 'I could not find a strong match yet. Try adding destination, dates, and budget so I can narrow options.';
    } else {
      reply = `I found ${recommendations.length} stay options based on your request.\n${recommendations
          .slice(0, 3)
          .map(
            (r, i) =>
              `${i + 1}. ${r.name} in ${r.address || 'selected area'} - ${r.price_per_night} ${r.currency}/night, rating ${
                Number(r.avg_rating) || 0
              }, reviews ${r.review_count}`
          )
          .join('\n')}${
          memory.length > 2 ? '\n\nI also used your earlier messages in this session for context.' : ''
        }`;
    }

    this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
    await this.logInteraction(input.userId, 'AI_CHAT_RESPONSE', {
      sessionId: input.sessionId,
      matchedRooms: recommendations.map(r => r.id),
      intents: Object.keys(intents).filter(k => intents[k as keyof typeof intents])
    });

    const contextualActions = this.buildActionLinks(lower, recommendations, intents);

    return {
      reply,
      suggestions: this.generateSuggestions(intents, recommendations.length > 0),
      actions: contextualActions,
      escalateToHuman: hasEscalationIntent,
      recommendations
    };
  }

  private static buildActionLinks(lower: string, recommendations: Array<{ id: number }>, intents: any) {
    const links: Array<{ label: string; href: string }> = [];

    if (recommendations.length > 0) {
      links.push({ label: 'View top stay', href: `/rooms/${recommendations[0].id}` });
      if (intents.location) links.push({ label: 'Open map results', href: '/explore' });
    } else {
      links.push({ label: 'Browse all stays', href: '/rooms' });
    }

    if (intents.booking) {
      links.push({ label: 'My bookings', href: '/my-bookings' });
    }
    if (lower.includes('upgrade') || lower.includes('plan') || lower.includes('subscription')) {
      links.push({ label: 'Upgrade plan', href: '/pricing' });
    }
    if (lower.includes('host') || lower.includes('contact') || intents.escalate) {
      links.push({ label: 'Open messages', href: '/chat' });
    }
    if (intents.amenities) {
      links.push({ label: 'Filter amenities', href: '/rooms?filter=amenities' });
    }

    return links.slice(0, 4);
  }

  static async getPersonalizedRecommendations(userId: number, limit = 10) {
    const bookings = await prisma.booking.findMany({
      where: { user_id: userId, status: BookingStatus.checked_out },
      include: { Room: true },
      orderBy: { created_at: 'desc' },
      take: 20
    });
    const saved = await prisma.savedRoom.findMany({
      where: { user_id: userId },
      select: { room_id: true }
    });
    const excluded = new Set<number>([...saved.map(s => s.room_id), ...bookings.map(b => b.room_id || -1)]);
    const preferredCategories = new Set(bookings.map(b => b.Room?.category).filter(Boolean));

    // Get diverse recommendations: mix of preferred categories and others
    const preferredRooms = preferredCategories.size > 0 ? await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { notIn: Array.from(excluded).filter(n => n > 0) },
        category: { in: Array.from(preferredCategories) as any[] }
      },
      include: {
        RoomImage: { where: { is_primary: true }, take: 1 }
      },
      orderBy: [{ avg_rating: 'desc' }, { review_count: 'desc' }],
      take: Math.ceil(limit * 0.7) // 70% from preferred
    }) : [];

    const otherRooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { notIn: [...Array.from(excluded).filter(n => n > 0), ...preferredRooms.map(r => r.id)] },
        category: preferredCategories.size > 0 ? { notIn: Array.from(preferredCategories) as any[] } : undefined
      },
      include: {
        RoomImage: { where: { is_primary: true }, take: 1 }
      },
      orderBy: [{ avg_rating: 'desc' }, { review_count: 'desc' }],
      take: limit - preferredRooms.length
    });

    const rooms = [...preferredRooms, ...otherRooms];

    const ranked = rooms.map((room, idx) => ({
      ...room,
      rankReason: preferredCategories.has(room.category as any)
        ? 'Similar to your previous stays'
        : 'Discover new experiences',
      confidenceScore: Math.max(0.55, 1 - idx * 0.06)
    }));

    await this.logInteraction(userId, 'AI_RECOMMENDATIONS_GENERATED', { count: ranked.length, preferredCount: preferredRooms.length });
    return ranked;
  }

  static async getHostInsights(hostId: number) {
    const hostRooms = await prisma.room.findMany({
      where: { owner_id: hostId },
      include: {
        Booking: true,
        Review: true
      }
    });

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 86400000);

    // Seasonal factor: higher demand in Dec-Mar, Jun-Aug
    const month = now.getMonth() + 1;
    const seasonalMultiplier = (month >= 12 || month <= 3) || (month >= 6 && month <= 8) ? 1.1 : 0.95;

    const roomInsights = hostRooms.map(room => {
      const recentBookings = room.Booking.filter(b => b.created_at >= thirtyDaysAgo && b.status !== BookingStatus.cancelled);
      const allRecentBookings = room.Booking.filter(b => b.created_at >= ninetyDaysAgo);
      const cancelledBookings = allRecentBookings.filter(b => b.status === BookingStatus.cancelled);

      const bookedNights = recentBookings.reduce((acc, b) => {
        const nights = Math.max(1, Math.ceil((b.check_out.getTime() - b.check_in.getTime()) / 86400000));
        return acc + nights;
      }, 0);
      const occupancy = Math.min(1, bookedNights / 30);

      // Booking velocity: bookings per week
      const weeks = 4;
      const bookingVelocity = recentBookings.length / weeks;

      // Cancellation rate
      const cancellationRate = allRecentBookings.length > 0 ? cancelledBookings.length / allRecentBookings.length : 0;

      // Price suggestion with seasonal adjustment
      let suggestedPrice = room.price_per_night;
      if (occupancy > 0.8) {
        suggestedPrice = Math.round(room.price_per_night * 1.15 * seasonalMultiplier);
      } else if (occupancy < 0.35) {
        suggestedPrice = Math.round(room.price_per_night * 0.85 * seasonalMultiplier);
      } else {
        suggestedPrice = Math.round(room.price_per_night * seasonalMultiplier);
      }

      const sentiment = this.computeSentiment(room.Review.map(r => r.comment || ''));

      return {
        room_id: room.id,
        room_name: room.name,
        occupancy30d: Number((occupancy * 100).toFixed(1)),
        currentPrice: room.price_per_night,
        suggestedPrice,
        sentiment,
        demandSignal: occupancy > 0.7 ? 'high' : occupancy < 0.4 ? 'low' : 'stable',
        bookingVelocity: Number(bookingVelocity.toFixed(1)),
        cancellationRate: Number((cancellationRate * 100).toFixed(1))
      };
    });

    const summary = {
      totalRooms: hostRooms.length,
      avgOccupancy30d:
        roomInsights.length === 0 ? 0 : Number((roomInsights.reduce((s, r) => s + r.occupancy30d, 0) / roomInsights.length).toFixed(1)),
      avgBookingVelocity: roomInsights.length === 0 ? 0 : Number((roomInsights.reduce((s, r) => s + r.bookingVelocity, 0) / roomInsights.length).toFixed(1)),
      avgCancellationRate: roomInsights.length === 0 ? 0 : Number((roomInsights.reduce((s, r) => s + r.cancellationRate, 0) / roomInsights.length).toFixed(1)),
      rooms: roomInsights
    };

    await this.logInteraction(hostId, 'AI_HOST_INSIGHTS_VIEWED', { roomCount: hostRooms.length });
    return summary;
  }

  static async getAdminInsights(adminId: number) {
    const now = new Date();
    const d30 = new Date(now.getTime() - 30 * 86400000);
    const d90 = new Date(now.getTime() - 90 * 86400000);
    const d180 = new Date(now.getTime() - 180 * 86400000);

    const [paid30, bookingsPaid30, failedPayments30, failedPaymentsWithUser, monthlyRevenue, reviewSentiment] = await Promise.all([
      prisma.payment.aggregate({
        where: { status: PaymentStatus.paid, created_at: { gte: d30 } },
        _sum: { amount: true }
      }),
      prisma.booking.count({
        where: { created_at: { gte: d30 }, Payment: { status: PaymentStatus.paid } }
      }),
      prisma.payment.count({
        where: { status: PaymentStatus.failed, created_at: { gte: d30 } }
      }),
      prisma.payment.findMany({
        where: { status: PaymentStatus.failed, created_at: { gte: d30 } },
        include: { Booking: { select: { user_id: true } } }
      }),
      prisma.payment.groupBy({
        by: ['created_at'],
        where: { status: PaymentStatus.paid, created_at: { gte: d180 } },
        _sum: { amount: true }
      }),
      prisma.review.findMany({
        where: { created_at: { gte: d90 } },
        select: { comment: true, rating: true }
      })
    ]);

    // Better suspicious user detection: users with multiple failed payments
    const userFailedCount: { [key: number]: number } = {};
    failedPaymentsWithUser.forEach(p => {
      const uid = p.Booking?.user_id;
      if (uid) userFailedCount[uid] = (userFailedCount[uid] || 0) + 1;
    });
    const suspiciousUsers = Object.entries(userFailedCount).filter(([, count]) => count >= 2).map(([uid]) => Number(uid));

    // Weighted revenue forecasting: recent months have higher weight
    let totalWeightedRevenue = 0;
    let totalWeight = 0;
    monthlyRevenue.forEach(r => {
      const daysAgo = (now.getTime() - r.created_at.getTime()) / 86400000;
      const weight = daysAgo < 30 ? 3 : daysAgo < 90 ? 2 : 1; // Recent more weight
      totalWeightedRevenue += (r._sum.amount || 0) * weight;
      totalWeight += weight;
    });
    const avgDaily = totalWeight > 0 ? totalWeightedRevenue / totalWeight / 30 : 0;

    const forecast30d = Math.round(avgDaily * 30);
    const revenue30d = paid30._sum.amount || 0;

    // Review sentiment trends
    const recentSentiment = this.computeSentiment(reviewSentiment.map(r => r.comment || ''));
    const avgRating = reviewSentiment.length > 0 ? reviewSentiment.reduce((s, r) => s + r.rating, 0) / reviewSentiment.length : 0;

    const signals = [
      `Failed payments in last 30 days: ${failedPayments30}`,
      `Bookings paid in last 30 days: ${bookingsPaid30}`,
      `Suspicious users (≥2 failed payments): ${suspiciousUsers.length}`,
      `Review sentiment trend: ${recentSentiment} (avg rating: ${avgRating.toFixed(1)})`,
      `Revenue growth: ${revenue30d > forecast30d * 0.9 ? 'stable' : revenue30d > forecast30d * 0.7 ? 'declining' : 'concerning'}`
    ];

    await this.logInteraction(adminId, 'AI_ADMIN_FORECAST_GENERATED', {
      revenue30d,
      forecast30d,
      suspiciousUsers: suspiciousUsers.length,
      sentiment: recentSentiment
    });

    return {
      revenue30d,
      paidBookings30d: bookingsPaid30,
      failedPayments30d: failedPayments30,
      suspiciousUsers,
      forecast30d,
      signals,
      reviewSentiment: recentSentiment,
      avgReviewRating: Number(avgRating.toFixed(1))
    };
  }

  static async generateHostListingDescription(hostId: number, prompt: string) {
    const room = await prisma.room.findFirst({
      where: { owner_id: hostId, is_active: true },
      orderBy: { created_at: 'desc' }
    });

    const title = room?.name || 'Premium Stay';
    const beds = room?.beds || 1;
    const baths = room?.baths || 1;
    const capacity = room?.capacity || 2;
    const location = room?.address || room?.location || 'central location';
    const category = room?.category || 'STAY';

    return `${title} is a ${category.toLowerCase()} designed for up to ${capacity} guests, with ${beds} bed(s) and ${baths} bath(s) in ${location}. ${
      prompt ? `Guest focus: ${prompt}. ` : ''
    }Expect a clean, reliable, and host-supported experience with clear check-in guidance and responsive communication.`;
  }

  private static async searchContextualRooms(message: string, userId: number, intents: any) {
    const lower = message.toLowerCase();
    const priceMatch = lower.match(/(\d{2,6})/g);
    const budget = priceMatch?.length ? Math.max(...priceMatch.map(v => Number(v)).filter(v => Number.isFinite(v))) : undefined;

    // Extract location from message
    const locationKeywords = ['nairobi', 'mombasa', 'kisumu', 'nakuru', 'eldoret', 'kenya', 'uganda', 'tanzania'];
    const detectedLocation = locationKeywords.find(loc => lower.includes(loc));

    // Get user's past locations for preference
    const userBookings = await prisma.booking.findMany({
      where: { user_id: userId, status: 'checked_out' },
      include: { Room: { select: { address: true, location: true } } },
      take: 10
    });
    const preferredLocations = [...new Set(userBookings.map(b => b.Room?.address || b.Room?.location).filter(Boolean))];

    const savedRoomIds = await prisma.savedRoom.findMany({
      where: { user_id: userId },
      select: { room_id: true }
    });

    // Get user's amenity preferences from past bookings
    const amenityPrefs = await this.getUserAmenityPreferences(userId);

    return prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { notIn: savedRoomIds.map(r => r.room_id) },
        is_eco: intents.eco ? true : undefined,
        price_per_night: budget ? { lte: budget } : undefined,
        address: detectedLocation ? { contains: detectedLocation, mode: 'insensitive' } : undefined,
        // Add amenity filtering if detected
        ...(intents.amenities && amenityPrefs.length > 0 ? {
          amenities: { some: { name: { in: amenityPrefs } } }
        } : {})
      },
      orderBy: [
        { avg_rating: 'desc' },
        { review_count: 'desc' },
        { created_at: 'desc' }
      ],
      take: intents.instant ? 12 : 8
    });
  }

  private static async getUserAmenityPreferences(userId: number): Promise<string[]> {
    const bookings = await prisma.booking.findMany({
      where: { user_id: userId, status: 'checked_out' },
      include: { Room: { include: { RoomService: { include: { RoomAmenity: true } } } } },
      take: 20
    });

    const amenityCounts: { [key: string]: number } = {};
    bookings.forEach(booking => {
      booking.Room?.RoomService.forEach(rs => {
        const name = rs.RoomAmenity.name;
        amenityCounts[name] = (amenityCounts[name] || 0) + 1;
      });
    });

    return Object.entries(amenityCounts)
      .filter(([, count]) => count >= 2)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name]) => name);
  }

  private static computeSentiment(comments: string[]) {
    const positiveWords = ['great', 'amazing', 'clean', 'friendly', 'perfect', 'excellent', 'love', 'wonderful', 'fantastic', 'superb', 'outstanding', 'brilliant', 'awesome', 'incredible', 'marvelous', 'delightful', 'pleasing', 'satisfying', 'enjoyable', 'comfortable'];
    const negativeWords = ['bad', 'dirty', 'late', 'noisy', 'worst', 'poor', 'issue', 'terrible', 'awful', 'horrible', 'disgusting', 'uncomfortable', 'rude', 'slow', 'broken', 'overpriced', 'disappointing', 'frustrating', 'annoying', 'inconvenient'];

    let score = 0;
    for (const c of comments) {
      const txt = c.toLowerCase();
      for (const p of positiveWords) if (txt.includes(p)) score += 1;
      for (const n of negativeWords) if (txt.includes(n)) score -= 1;
    }
    if (score > 5) return 'very positive';
    if (score > 2) return 'positive';
    if (score < -3) return 'negative';
    if (score < -5) return 'very negative';
    return 'neutral';
  }

  private static detectIntents(lower: string) {
    return {
      booking: /\b(book|reserve|rent|stay|accommodation)\b/.test(lower),
      location: /\b(in|at|near|city|country|place|destination)\b/.test(lower) || /\b(nairobi|kenya|mombasa|uganda|tanzania|rwanda|burundi)\b/i.test(lower),
      budget: /\b(price|cost|budget|cheap|expensive|affordable)\b/.test(lower) || /\$\d+|\d+\s*(usd|kes|shillings)/.test(lower),
      dates: /\b(when|date|check.?in|check.?out|night|week|month)\b/.test(lower),
      amenities: /\b(pool|wifi|parking|kitchen|pet|gym|spa|beach)\b/.test(lower),
      eco: /\b(eco|sustainable|green|environment)\b/.test(lower),
      instant: /\b(instant|immediate|quick|fast)\b/.test(lower),
      description: /\b(description|listing|copy|draft|write)\b/.test(lower),
      listing: /\b(listing|property|home|house|apartment)\b/.test(lower),
      fraud: /\b(fraud|scam|suspicious|fake)\b/.test(lower),
      forecast: /\b(forecast|predict|future|trend)\b/.test(lower),
      insights: /\b(insight|analytics|data|report)\b/.test(lower),
      escalate: /\b(agent|human|support|complaint|help|issue|problem)\b/.test(lower)
    };
  }

  private static isFollowUpQuestion(lower: string, lastMessage: string): boolean {
    const followUpWords = ['yes', 'no', 'more', 'details', 'explain', 'why', 'how', 'what', 'tell me'];
    return followUpWords.some(word => lower.includes(word)) && lastMessage.length > 50;
  }

  private static generateFollowUpResponse(lower: string, lastMessage: string, userId: number): string {
    if (lower.includes('yes') || lower.includes('more')) {
      return 'Great! Let me provide more details. What specific aspect would you like to know more about?';
    }
    if (lower.includes('no') || lower.includes('different')) {
      return 'No problem. Let me suggest some alternatives or you can tell me what you\'re looking for.';
    }
    if (lower.includes('why') || lower.includes('explain')) {
      return 'I base my recommendations on factors like location, price, ratings, and your past preferences. Would you like me to explain a specific recommendation?';
    }
    return 'I\'m here to help! Could you clarify what you mean?';
  }

  private static generateSuggestions(intents: any, hasRecommendations: boolean): string[] {
    const suggestions = [];
    if (intents.location) suggestions.push('Show map view');
    if (intents.budget) suggestions.push('Filter by price range');
    if (intents.amenities) suggestions.push('Filter by amenities');
    if (hasRecommendations) {
      suggestions.push('View all options', 'Compare prices');
    } else {
      suggestions.push('Browse popular destinations', 'Tell me your preferences');
    }
    return suggestions.slice(0, 3);
  }

  private static async logInteraction(userId: number, action: string, payload: any) {
    try {
      await prisma.auditLog.create({
        data: {
          user_id: userId,
          action,
          entity: 'AI_ASSISTANT',
          new_values: payload
        }
      });
    } catch {
      // Non-blocking logging
    }
  }
}
