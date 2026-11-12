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
        room: {
          hostId
        }
      },
      select: {
        id: true,
        total_price: true,
        status: true,
        created_at: true,
        check_in: true,
        check_out: true,
        room: {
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
    const payouts = await prisma.payout.findMany({
      where: {
        hostId,
        status: 'pending'
      }
    });

    const pendingPayouts = payouts.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

    // Get last payout
    const lastPayout = await prisma.payout.findFirst({
      where: {
        hostId,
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
    const data = await prisma.payout.findMany({
      where: { hostId },
      orderBy: { created_at: 'desc' },
      take: limit
    });

    return data || [];
  }

  /**
   * Get co-hosts for a host
   */
  static async getCoHosts(hostId: string) {
    const data = await prisma.coHostPermission.findMany({
      where: { hostId },
      include: {
        coHost: {
          select: {
            id: true,
            email: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    return data.map(perm => ({
      id: perm.coHostId,
      name: perm.coHost?.name || 'Unknown',
      email: perm.coHost?.email,
      joinDate: perm.created_at,
      status: 'active',
      permissions: {
        manageBookings: perm.canManageBookings,
        viewAnalytics: perm.canViewEarnings,
        editListings: perm.canManagePricing,
        managePayments: perm.canManageCalendar
      }
    })) || [];
  }

  /**
   * Get co-host invitations for a host
   */
  static async getCoHostInvitations(hostId: string) {
    const data = await prisma.coHostInvitation.findMany({
      where: { hostId },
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

    const data = await prisma.coHostInvitation.create({
      data: {
        hostId,
        inviteeEmail: email,
        status: 'PENDING',
        initialPermissions: permissions as any,
        expiresAt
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
    const invitation = await prisma.coHostInvitation.findUnique({
      where: { id: invitationId }
    });

    if (!invitation) throw new Error('Invitation not found');

    // Create co_host_permissions entry
    const permissions = normalizeCoHostPermissions((invitation.initialPermissions as any) || {});

    await prisma.coHostPermission.create({
      data: {
        host_id: invitation.host_id,
        coHostId,
        canManageBookings: permissions.manageBookings,
        canManagePricing: permissions.viewAnalytics,
        canManageCalendar: permissions.editListings,
        canViewEarnings: permissions.managePayments
      }
    });

    // Update invitation status
    await prisma.coHostInvitation.update({
      where: { id: invitationId },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        inviteeId: coHostId
      }
    });

    return true;
  }

  /**
   * Update co-host permissions
   */
  static async updateCoHostPermissions(hostId: string, coHostId: string, permissions: CoHostPermissions) {
    const normalizedPermissions = normalizeCoHostPermissions(permissions);

    await prisma.coHostPermission.updateMany({
      where: {
        hostId,
        coHostId
      },
      data: {
        canManageBookings: normalizedPermissions.manageBookings,
        canManagePricing: normalizedPermissions.viewAnalytics,
        canManageCalendar: normalizedPermissions.editListings,
        canViewEarnings: normalizedPermissions.managePayments
      }
    });

    return true;
  }

  /**
   * Remove co-host
   */
  static async removeCoHost(hostId: string, coHostId: string) {
    await prisma.coHostPermission.deleteMany({
      where: {
        hostId,
        coHostId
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
      where: { hostId },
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
    return data.map(p => ({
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
        pricePerNight: true,
        maxGuests: true,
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
      capacity: room.maxGuests || 0,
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
      price_per_night: Number(room.pricePerNight),
      category: room.category ?? undefined,
      amenities: room.amenities ?? [],
      capacity: room.maxGuests ?? undefined,
      avg_rating: room.avgRating ? Number(room.avgRating) : undefined,
      total_reviews: room.reviews?.length || 0,
      image_count: room.images?.length || 0,
    });

    return tips;
  }
}
