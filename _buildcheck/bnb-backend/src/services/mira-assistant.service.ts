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

    if (input.role === Role.HOST && (lower.includes('description') || lower.includes('listing copy'))) {
      const generated = await this.generateHostListingDescription(input.userId, message);
      const reply = `Here is a listing draft you can use:\n\n${generated}`;
      this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
      await this.logInteraction(input.userId, 'AI_HOST_DESCRIPTION', { sessionId: input.sessionId, prompt: message });
      return {
        reply,
        suggestions: ['Ask for a shorter version', 'Ask for SEO-friendly title'],
        actions: [{ label: 'Manage your homes', href: '/host/homes' }],
        escalateToHuman: false
      };
    }

    if (input.role === Role.SUPER_ADMIN && (lower.includes('fraud') || lower.includes('forecast') || lower.includes('insight'))) {
      const insights = await this.getAdminInsights(input.userId);
      const reply = `Platform summary:\n- Revenue (30d): ${insights.revenue30d}\n- Paid bookings (30d): ${insights.paidBookings30d}\n- Suspicious users flagged: ${insights.suspiciousUsers.length}\n- Forecast next 30d: ${insights.forecast30d}\n\nTop signals:\n${insights.signals.map(s => `- ${s}`).join('\n')}`;
      this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
      await this.logInteraction(input.userId, 'AI_ADMIN_INSIGHTS', { sessionId: input.sessionId });
      return {
        reply,
        suggestions: ['Show suspicious users', 'Show payment anomalies'],
        actions: [
          { label: 'Open payments dashboard', href: '/super-admin/payments' },
          { label: 'Open audit logs', href: '/super-admin/audit-logs' }
        ],
        escalateToHuman: false,
        data: insights
      };
    }

    const recommendations = await this.searchContextualRooms(message, input.userId);
    const memory = this.getMemory(input.sessionId);
    const hasEscalationIntent =
      lower.includes('agent') || lower.includes('human') || lower.includes('support') || lower.includes('complaint');

    const reply =
      recommendations.length === 0
        ? 'I could not find a strong match yet. Try adding destination, dates, and budget so I can narrow options.'
        : `I found ${recommendations.length} stay options based on your request.\n${recommendations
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

    this.pushMemory(input.sessionId, { role: 'assistant', content: reply, at: Date.now() });
    await this.logInteraction(input.userId, 'AI_CHAT_RESPONSE', {
      sessionId: input.sessionId,
      matchedRooms: recommendations.map(r => r.id)
    });

    const contextualActions = this.buildActionLinks(lower, recommendations);

    return {
      reply,
      suggestions: [
        'Filter by lower price',
        'Only show instant-book options',
        'Compare value-for-money options'
      ],
      actions: contextualActions,
      escalateToHuman: hasEscalationIntent,
      recommendations
    };
  }

  private static buildActionLinks(lower: string, recommendations: Array<{ id: number }>) {
    const links: Array<{ label: string; href: string }> = [];

    if (recommendations.length > 0) {
      links.push({ label: 'View top stay', href: `/rooms/${recommendations[0].id}` });
      links.push({ label: 'Open map results', href: '/explore' });
    } else {
      links.push({ label: 'Browse all stays', href: '/rooms' });
    }

    if (lower.includes('booking') || lower.includes('reservation')) {
      links.push({ label: 'My bookings', href: '/my-bookings' });
    }
    if (lower.includes('upgrade') || lower.includes('plan') || lower.includes('subscription')) {
      links.push({ label: 'Upgrade plan', href: '/pricing' });
    }
    if (lower.includes('host') || lower.includes('contact')) {
      links.push({ label: 'Open messages', href: '/chat' });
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

    const rooms = await prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { notIn: Array.from(excluded).filter(n => n > 0) },
        category: preferredCategories.size > 0 ? { in: Array.from(preferredCategories) as any[] } : undefined
      },
      include: {
        RoomImage: { where: { is_primary: true }, take: 1 }
      },
      orderBy: [{ avg_rating: 'desc' }, { review_count: 'desc' }],
      take: limit
    });

    const ranked = rooms.map((room, idx) => ({
      ...room,
      rankReason: idx < 3 ? 'High rating and similar to your previous stays' : 'Popular with similar guests',
      confidenceScore: Math.max(0.55, 1 - idx * 0.06)
    }));

    await this.logInteraction(userId, 'AI_RECOMMENDATIONS_GENERATED', { count: ranked.length });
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

    const roomInsights = hostRooms.map(room => {
      const recentBookings = room.Booking.filter(b => b.created_at >= thirtyDaysAgo && b.status !== BookingStatus.cancelled);
      const bookedNights = recentBookings.reduce((acc, b) => {
        const nights = Math.max(1, Math.ceil((b.check_out.getTime() - b.check_in.getTime()) / 86400000));
        return acc + nights;
      }, 0);
      const occupancy = Math.min(1, bookedNights / 30);
      const suggestedPrice =
        occupancy > 0.8 ? Math.round(room.price_per_night * 1.12) : occupancy < 0.35 ? Math.round(room.price_per_night * 0.9) : room.price_per_night;
      const sentiment = this.computeSentiment(room.Review.map(r => r.comment || ''));

      return {
        room_id: room.id,
        room_name: room.name,
        occupancy30d: Number((occupancy * 100).toFixed(1)),
        currentPrice: room.price_per_night,
        suggestedPrice,
        sentiment,
        demandSignal: occupancy > 0.7 ? 'high' : occupancy < 0.4 ? 'low' : 'stable'
      };
    });

    const summary = {
      totalRooms: hostRooms.length,
      avgOccupancy30d:
        roomInsights.length === 0 ? 0 : Number((roomInsights.reduce((s, r) => s + r.occupancy30d, 0) / roomInsights.length).toFixed(1)),
      rooms: roomInsights
    };

    await this.logInteraction(hostId, 'AI_HOST_INSIGHTS_VIEWED', { roomCount: hostRooms.length });
    return summary;
  }

  static async getAdminInsights(adminId: number) {
    const now = new Date();
    const d30 = new Date(now.getTime() - 30 * 86400000);
    const d90 = new Date(now.getTime() - 90 * 86400000);

    const [paid30, bookingsPaid30, failedPayments30, userFailed, monthlyRevenue] = await Promise.all([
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
      prisma.payment.groupBy({
        by: ['booking_id'],
        where: { status: PaymentStatus.failed, created_at: { gte: d30 }, booking_id: { not: null } },
        _count: { id: true }
      }),
      prisma.payment.groupBy({
        by: ['created_at'],
        where: { status: PaymentStatus.paid, created_at: { gte: d90 } },
        _sum: { amount: true }
      })
    ]);

    const suspiciousUsers = userFailed.filter(x => x._count.id >= 3).map(x => x.booking_id);
    const avgDaily =
      monthlyRevenue.length === 0
        ? 0
        : monthlyRevenue.reduce((s, r) => s + (r._sum.amount || 0), 0) / 90;

    const forecast30d = Math.round(avgDaily * 30);
    const revenue30d = paid30._sum.amount || 0;

    const signals = [
      `Failed payments in last 30 days: ${failedPayments30}`,
      `Bookings paid in last 30 days: ${bookingsPaid30}`,
      `Potentially suspicious payment chains: ${suspiciousUsers.length}`
    ];

    await this.logInteraction(adminId, 'AI_ADMIN_FORECAST_GENERATED', {
      revenue30d,
      forecast30d,
      suspiciousUsers: suspiciousUsers.length
    });

    return {
      revenue30d,
      paidBookings30d: bookingsPaid30,
      failedPayments30d: failedPayments30,
      suspiciousUsers,
      forecast30d,
      signals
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

  private static async searchContextualRooms(message: string, userId: number) {
    const lower = message.toLowerCase();
    const priceMatch = lower.match(/(\d{2,6})/g);
    const budget = priceMatch?.length ? Math.max(...priceMatch.map(v => Number(v)).filter(v => Number.isFinite(v))) : undefined;
    const isEco = lower.includes('eco') || lower.includes('sustainable');
    const instant = lower.includes('instant');

    const savedRoomIds = await prisma.savedRoom.findMany({
      where: { user_id: userId },
      select: { room_id: true }
    });

    return prisma.room.findMany({
      where: {
        is_published: true,
        is_active: true,
        id: { notIn: savedRoomIds.map(r => r.room_id) },
        is_eco: isEco ? true : undefined,
        price_per_night: budget ? { lte: budget } : undefined
      },
      orderBy: [{ avg_rating: 'desc' }, { review_count: 'desc' }, { created_at: 'desc' }],
      take: instant ? 12 : 8
    });
  }

  private static computeSentiment(comments: string[]) {
    const positiveWords = ['great', 'amazing', 'clean', 'friendly', 'perfect', 'excellent', 'love'];
    const negativeWords = ['bad', 'dirty', 'late', 'noisy', 'worst', 'poor', 'issue'];

    let score = 0;
    for (const c of comments) {
      const txt = c.toLowerCase();
      for (const p of positiveWords) if (txt.includes(p)) score += 1;
      for (const n of negativeWords) if (txt.includes(n)) score -= 1;
    }
    if (score > 3) return 'positive';
    if (score < -2) return 'negative';
    return 'neutral';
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
