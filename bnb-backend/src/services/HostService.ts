import { createClient } from '@supabase/supabase-js';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { Database } from '../types/database.js';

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
  static async inviteCoHost(hostId: string, email: string, initialPermissions: any) {
    const { data, error } = await supabase
      .from('co_host_invitations')
      .insert({
        host_id: hostId,
        invited_email: email,
        status: 'pending',
        initial_permissions: initialPermissions
      })
      .select()
      .single();

    if (error) throw error;

    // TODO: Send invitation email to the co-host
    console.log(`Invitation sent to ${email}`);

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
    const permissions = invitation.initial_permissions;
    const { error: permError } = await supabase
      .from('co_host_permissions')
      .insert({
        host_id: invitation.host_id,
        co_host_id: coHostId,
        status: 'accepted',
        joined_at: new Date().toISOString(),
        can_manage_bookings: permissions.can_manage_bookings,
        can_view_analytics: permissions.can_view_analytics,
        can_edit_listings: permissions.can_edit_listings,
        can_manage_payments: permissions.can_manage_payments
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
  static async updateCoHostPermissions(hostId: string, coHostId: string, permissions: any) {
    const { error } = await supabase
      .from('co_host_permissions')
      .update({
        can_manage_bookings: permissions.manageBookings,
        can_view_analytics: permissions.viewAnalytics,
        can_edit_listings: permissions.editListings,
        can_manage_payments: permissions.managePayments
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
    return resources;
  }
}
