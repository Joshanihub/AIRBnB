import { createClient } from '@supabase/supabase-js';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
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

// Use untyped client: co_host_permissions/payouts/co_host_invitations tables
// are in the DB but not yet in the generated Database type.
// Run `npx supabase gen types typescript` to regenerate and restore generic.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export class HostService {
  /**
   * Get earnings summary for a host
   */
  static async getEarningsSummary(hostId: string) {
    const currentMonth = new Date();
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);

    // Get all bookings for the host's properties
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        id,
        total_amount,
        status,
        created_at,
        check_in,
        check_out,
        rooms (id, host_id)
      `)
      .eq('rooms.host_id', hostId)
      .eq('status', 'completed')
      .gte('created_at', new Date(currentMonth.getFullYear() - 1, currentMonth.getMonth(), 1).toISOString());

    if (error) throw error;

    // Calculate totals
    const totalEarnings = bookings?.reduce((sum, b) => sum + b.total_amount / 100, 0) || 0;
    const thisMonthEarnings = bookings?.filter(b => new Date(b.created_at) >= monthStart).reduce((sum, b) => sum + b.total_amount / 100, 0) || 0;

    // Get pending payouts
    const { data: payouts } = await supabase
      .from('payouts')
      .select('*')
      .eq('host_id', hostId)
      .eq('status', 'pending');

    const pendingPayouts = payouts?.reduce((sum, p) => sum + p.amount, 0) || 0;

    // Get last payout
    const { data: lastPayout } = await supabase
      .from('payouts')
      .select('created_at')
      .eq('host_id', hostId)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(1);

    // Calculate revenue by month (last 6 months)
    const revenueByMonth = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - i, 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1);

      const monthBookings = bookings?.filter(b => {
        const bookingDate = new Date(b.created_at);
        return bookingDate >= monthDate && bookingDate < monthEnd;
      }).reduce((sum, b) => sum + b.total_amount / 100, 0) || 0;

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
      lastPayoutDate: lastPayout?.[0]?.created_at || null,
      revenueByMonth
    };
  }

  /**
   * Get payout history for a host
   */
  static async getPayouts(hostId: string, limit: number = 20) {
    const { data, error } = await supabase
      .from('payouts')
      .select('*')
      .eq('host_id', hostId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  /**
   * Get co-hosts for a host
   */
  static async getCoHosts(hostId: string) {
    const { data, error } = await supabase
      .from('co_host_permissions')
      .select(`
        id,
        co_host_id,
        status,
        created_at,
        joined_at,
        can_manage_bookings,
        can_view_analytics,
        can_edit_listings,
        can_manage_payments,
        users!co_host_id (
          id,
          email,
          user_metadata
        )
      `)
      .eq('host_id', hostId);

    if (error) throw error;

    return data?.map(perm => ({
      id: perm.co_host_id,
      name: (perm.users as any)?.[0]?.user_metadata?.name || 'Unknown',
      email: (perm.users as any)?.[0]?.email,
      joinDate: perm.joined_at || perm.created_at,
      status: perm.status,
      permissions: {
        manageBookings: perm.can_manage_bookings,
        viewAnalytics: perm.can_view_analytics,
        editListings: perm.can_edit_listings,
        managePayments: perm.can_manage_payments
      }
    })) || [];
  }

  /**
   * Get co-host invitations for a host
   */
  static async getCoHostInvitations(hostId: string) {
    const { data, error } = await supabase
      .from('co_host_invitations')
      .select('*')
      .eq('host_id', hostId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Invite a co-host
   */
  static async inviteCoHost(hostId: string, email: string, initialPermissions: CoHostPermissions) {
    const permissions = normalizeCoHostPermissions(initialPermissions);
    const { data, error } = await supabase
      .from('co_host_invitations')
      .insert({
        host_id: hostId,
        invited_email: email,
        status: 'pending',
        initial_permissions: permissions
      })
      .select()
      .single();

    if (error) throw error;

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
    const { data: invitation, error: invError } = await supabase
      .from('co_host_invitations')
      .select('*')
      .eq('id', invitationId)
      .single();

    if (invError) throw invError;

    // Create co_host_permissions entry
    const permissions = normalizeCoHostPermissions(invitation.initial_permissions || {});
    const { error: permError } = await supabase
      .from('co_host_permissions')
      .insert({
        host_id: invitation.host_id,
        co_host_id: coHostId,
        status: 'accepted',
        joined_at: new Date().toISOString(),
        can_manage_bookings: permissions.manageBookings,
        can_view_analytics: permissions.viewAnalytics,
        can_edit_listings: permissions.editListings,
        can_manage_payments: permissions.managePayments
      });

    if (permError) throw permError;

    // Update invitation status
    const { error: updateError } = await supabase
      .from('co_host_invitations')
      .update({ status: 'accepted', accepted_at: new Date().toISOString() })
      .eq('id', invitationId);

    if (updateError) throw updateError;

    return true;
  }

  /**
   * Update co-host permissions
   */
  static async updateCoHostPermissions(hostId: string, coHostId: string, permissions: CoHostPermissions) {
    const normalizedPermissions = normalizeCoHostPermissions(permissions);
    const { error } = await supabase
      .from('co_host_permissions')
      .update({
        can_manage_bookings: normalizedPermissions.manageBookings,
        can_view_analytics: normalizedPermissions.viewAnalytics,
        can_edit_listings: normalizedPermissions.editListings,
        can_manage_payments: normalizedPermissions.managePayments
      })
      .eq('host_id', hostId)
      .eq('co_host_id', coHostId);

    if (error) throw error;
    return true;
  }

  /**
   * Remove co-host
   */
  static async removeCoHost(hostId: string, coHostId: string) {
    const { error } = await supabase
      .from('co_host_permissions')
      .delete()
      .eq('host_id', hostId)
      .eq('co_host_id', coHostId);

    if (error) throw error;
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
    const { data, error } = await supabase
      .from('rooms')
      .select('id, title, location, price_per_night, currency, status, avg_rating, created_at, capacity, bedrooms, amenities, category, base_price, min_price, max_price, smart_pricing_enabled, images:room_images(url, is_primary)')
      .eq('host_id', hostId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Process formatting similar to the frontend's expected properties format
    return (data || []).map(p => ({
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
    const { data: room, error } = await supabase
      .from('rooms')
      .select('id, title, location, price_per_night, capacity, bedrooms, amenities, category, host_id')
      .eq('id', propertyId)
      .single();

    if (error || !room) {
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
      bedrooms: room.bedrooms,
      capacity: room.capacity,
      amenities: room.amenities,
      category: room.category,
    });

    return suggestion;
  }

  /**
   * Get AI-powered optimization tips for a host's property listing
   */
  static async getOptimizationTips(hostId: string, propertyId: string) {
    const { data: room, error } = await supabase
      .from('rooms')
      .select(`
        id, title, description, location, price_per_night, category,
        amenities, capacity, avg_rating, host_id,
        room_images(id),
        reviews(id)
      `)
      .eq('id', propertyId)
      .single();

    if (error || !room) throw new Error('Property not found');
    if (room.host_id !== hostId) throw new Error('Unauthorized: You do not own this property');

    const { aiService } = await import('./ai.service.js');

    const tips = await aiService.analyzeListingForTips({
      title: room.title,
      description: room.description ?? undefined,
      location: room.location,
      price_per_night: room.price_per_night,
      category: room.category ?? undefined,
      amenities: room.amenities ?? [],
      capacity: room.capacity ?? undefined,
      avg_rating: room.avg_rating ?? undefined,
      total_reviews: Array.isArray(room.reviews) ? room.reviews.length : 0,
      image_count: Array.isArray(room.room_images) ? room.room_images.length : 0,
    });

    return tips;
  }
}
