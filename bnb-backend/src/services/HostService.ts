import { prisma } from './prisma.service.js';
import type { Database } from '../types/database.js';
import { sendEmail } from './email.service.js';

interface CoHostPermissions {
  manageBookings?: boolean;
  viewAnalytics?: boolean;
  editListings?: boolean;
  managePayments?: boolean;
  can_manage_bookings?: boolean;
  can_view_analytics?: boolean;
  can_edit_listings?: boolean;
  can_manage_payments?: boolean;
}

function normalizeCoHostPermissions(permissions: CoHostPermissions) {
  return {
    manageBookings: Boolean(permissions.manageBookings ?? permissions.can_manage_bookings),
    viewAnalytics: Boolean(permissions.viewAnalytics ?? permissions.can_view_analytics),
    editListings: Boolean(permissions.editListings ?? permissions.can_edit_listings),
    managePayments: Boolean(permissions.managePayments ?? permissions.can_manage_payments),
  };
}

export class HostService {
  /**
   * Get earnings summary for a host
   */
  static async getEarningsSummary(hostId: string) {
    const currentMonth = new Date();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const yearStart = new Date(currentMonth.getFullYear() - 1, currentMonth.getMonth(), 1);

    // Get all completed bookings for the host's properties
    const bookings = await prisma.bookings.findMany({
      where: {
        status: 'COMPLETED',
        created_at: {
          gte: yearStart
        },
        rooms: {
          host_id: hostId
        }
      },
      select: {
        id: true,
        total_price: true,
        status: true,
        created_at: true,
        check_in: true,
        check_out: true,
        rooms: {
          select: {
            id: true,
            host_id: true
          }
        }
      }
    });

    // Calculate totals
    const totalEarnings = bookings.reduce((sum, b) => sum + Number(b.total_price) / 100, 0) || 0;
    const thisMonthEarnings = bookings
      .filter(b => b.created_at >= monthStart)
      .reduce((sum, b) => sum + Number(b.total_price) / 100, 0) || 0;

    // Get pending payouts
    const payouts = await prisma.payouts.findMany({
      where: {
        host_id: hostId,
        status: 'pending'
      }
    });

    const pendingPayouts = payouts.reduce((sum: any, p: any) => sum + Number(p.amount), 0) || 0;

    // Get last payout
    const lastPayout = await prisma.payouts.findFirst({
      where: {
        host_id: hostId,
        status: 'completed'
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    // Calculate revenue by month (last 6 months)
    const revenueByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - i, 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1);

      const monthBookings = bookings
        .filter(b => b.created_at >= monthDate && b.created_at < monthEnd)
        .reduce((sum, b) => sum + Number(b.total_price) / 100, 0) || 0;

      revenueByMonth.push({
        month: monthDate.toLocaleString('en-US', { month: 'short' }),
        amount: Math.round(monthBookings * 100) // Convert back to cents for storage
      });
    }

    return {
      totalEarnings: Math.round(totalEarnings * 100),
      currentBalance: Math.round((totalEarnings - pendingPayouts) * 100),
      thisMonthEarnings: Math.round(thisMonthEarnings * 100),
      pendingPayouts: Math.round(pendingPayouts * 100),
      lastPayoutDate: lastPayout?.created_at || null,
      revenueByMonth
    };
  }

  /**
   * Get payout history for a host
   */
  static async getPayouts(hostId: string, limit: number = 20) {
    const data = await prisma.payouts.findMany({
      where: { host_id: hostId },
      orderBy: { created_at: 'desc' },
      take: limit
    });

    return data || [];
  }

  /**
   * Get co-hosts for a host
   */
  static async getCoHosts(hostId: string) {
    const data = await prisma.co_host_permissions.findMany({
      where: { host_id: hostId },
      include: {
        users_co_host_permissions_co_host_idTousers: {
          select: {
            id: true,
            email: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    return data.map((perm: any) => ({
      id: perm.co_host_id,
      name: perm.users_co_host_permissions_co_host_idTousers?.name || 'Unknown',
      email: perm.users_co_host_permissions_co_host_idTousers?.email,
      joinDate: perm.created_at,
      status: 'active',
      permissions: {
        manageBookings: perm.can_manage_bookings,
        viewAnalytics: perm.can_view_earnings,
        editListings: perm.can_manage_pricing,
        managePayments: perm.can_manage_calendar
      }
    })) || [];
  }

  /**
   * Get co-host invitations for a host
   */
  static async getCoHostInvitations(hostId: string) {
    const data = await prisma.co_host_invitations.findMany({
      where: { host_id: hostId },
      orderBy: { created_at: 'desc' }
    });

    return data || [];
  }

  /**
   * Invite a co-host
   */
  static async inviteCoHost(hostId: string, email: string, initialPermissions: CoHostPermissions) {
    const permissions = normalizeCoHostPermissions(initialPermissions);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    const data = await prisma.co_host_invitations.create({
      data: {
        id: crypto.randomUUID(),
        host_id: hostId,
        invitee_email: email,
        status: 'PENDING',
        initial_permissions: permissions as any,
        expires_at: expiresAt,
        created_at: new Date()
      }
    });

    await sendEmail({
      to: email,
      subject: 'You have been invited to co-host on Hearth',
      text: 'A Hearth host invited you to help manage their properties. Sign in to Hearth to review and accept the invitation.',
      html: '<p>A Hearth host invited you to help manage their properties.</p><p>Sign in to Hearth to review and accept the invitation.</p>',
    });

    return data;
  }

  /**
   * Accept co-host invitation
   */
  static async acceptCoHostInvitation(coHostId: string, invitationId: string) {
    // Get the invitation
    const invitation = await prisma.co_host_invitations.findUnique({
      where: { id: invitationId }
    });

    if (!invitation) throw new Error('Invitation not found');

    // Create co_host_permissions entry
    const permissions = normalizeCoHostPermissions((invitation.initial_permissions as any) || {});

    await prisma.co_host_permissions.create({
      data: {
        id: crypto.randomUUID(),
        host_id: invitation.host_id,
        co_host_id: coHostId,
        can_manage_bookings: permissions.manageBookings,
        can_manage_pricing: permissions.viewAnalytics,
        can_manage_calendar: permissions.editListings,
        can_view_earnings: permissions.managePayments,
        created_at: new Date(),
        updated_at: new Date()
      }
    });

    // Update invitation status
    await prisma.co_host_invitations.update({
      where: { id: invitationId },
      data: {
        status: 'ACCEPTED',
        accepted_at: new Date(),
        invitee_id: coHostId
      }
    });

    return true;
  }

  /**
   * Update co-host permissions
   */
  static async updateCoHostPermissions(hostId: string, coHostId: string, permissions: CoHostPermissions) {
    const normalizedPermissions = normalizeCoHostPermissions(permissions);

    await prisma.co_host_permissions.updateMany({
      where: {
        host_id: hostId,
        co_host_id: coHostId
      },
      data: {
        can_manage_bookings: normalizedPermissions.manageBookings,
        can_manage_pricing: normalizedPermissions.viewAnalytics,
        can_manage_calendar: normalizedPermissions.editListings,
        can_view_earnings: normalizedPermissions.managePayments,
        updated_at: new Date()
      }
    });

    return true;
  }

  /**
   * Remove co-host
   */
  static async removeCoHost(hostId: string, coHostId: string) {
    await prisma.co_host_permissions.deleteMany({
      where: {
        host_id: hostId,
        co_host_id: coHostId
      }
    });

    return true;
  }

  /**
   * Get host resources (static list with optional database lookup)
   */
  static async getHostResources(category?: string) {
    // For now, return static resources - can be extended to use database
    const resources = [
      {
        id: '1',
        title: 'Getting Started as a Host',
        description: 'A complete guide to setting up your first listing',
        category: 'getting-started',
        type: 'guide'
      },
      {
        id: '2',
        title: 'Setting Competitive Pricing',
        description: 'Learn how to price your property effectively',
        category: 'best-practices',
        type: 'video'
      }
    ];

    if (category) {
      return resources.filter(r => r.category === category);
    }
  }

  /**
   * Get properties for a host
   */
  static async getHostProperties(hostId: string) {
    const data = await prisma.rooms.findMany({
      where: { host_id: hostId },
      include: {
        reviews: {
          select: {
            id: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    // Process formatting similar to the frontend's expected properties format
    return data.map((p: any) => ({
      ...p,
      name: p.title,
      images: p.images || []
    }));
  }

  /**
   * Get smart pricing suggestion for a property using AI
   */
  static async getSmartPricingSuggestion(hostId: string, propertyId: string) {
    // 1. Verify ownership and get property data
    const room = await prisma.rooms.findUnique({
      where: { id: propertyId },
      select: {
        id: true,
        title: true,
        location: true,
        price_per_night: true,
        max_guests: true,
        bedrooms: true,
        amenities: true,
        category: true,
        host_id: true
      }
    });

    if (!room) {
      throw new Error('Property not found');
    }

    if (room.host_id !== hostId) {
      throw new Error('Unauthorized: You do not own this property');
    }

    // 2. Call AI Service to generate a suggestion
    const { aiService } = await import('./ai.service.js');

    const suggestion = await aiService.generatePricingSuggestion({
      id: room.id,
      address: room.location,
      property_type: 'Entire Home', // Fallback or map from DB if available
      bedrooms: room.bedrooms || 0,
      capacity: room.max_guests || 0,
      amenities: room.amenities || [],
      category: room.category || '',
    });

    return suggestion;
  }

  /**
   * Get AI-powered optimization tips for a host's property listing
   */
  static async getOptimizationTips(hostId: string, propertyId: string) {
    const room = await prisma.rooms.findUnique({
      where: { id: propertyId },
      include: {
        reviews: { select: { id: true } }
      }
    });

    if (!room) throw new Error('Property not found');
    if (room.host_id !== hostId) throw new Error('Unauthorized: You do not own this property');

    const { aiService } = await import('./ai.service.js');

    const tips = await aiService.analyzeListingForTips({
      title: room.title,
      description: room.description ?? undefined,
      location: room.location ?? '',
      price_per_night: Number(room.price_per_night),
      category: room.category ?? undefined,
      amenities: room.amenities ?? [],
      capacity: room.max_guests ?? undefined,
      avg_rating: room.avg_rating ? Number(room.avg_rating) : undefined,
      total_reviews: room.reviews?.length || 0,
      image_count: room.images?.length || 0,
    });

    return tips;
  }
}
