import api from '@/services/api';

/**
 * Host API utilities - Frontend integration
 * Calls the backend /api/v1/host/* endpoints
 */

export const hostApi = {
  /**
   * Get earnings summary
   */
  async getEarnings() {
    const response = await api.get('/host/earnings');
    return response.data;
  },

  /**
   * Get payout history
   */
  async getPayouts(limit: number = 20) {
    const response = await api.get('/host/payouts', {
      params: { limit }
    });
    return response.data;
  },

  /**
   * Get list of co-hosts
   */
  async getCoHosts() {
    const response = await api.get('/host/co-hosts');
    return response.data;
  },

  /**
   * Get co-host invitations
   */
  async getCoHostInvitations() {
    const response = await api.get('/host/co-hosts/invitations');
    return response.data;
  },

  /**
   * Invite a new co-host
   */
  async inviteCoHost(email: string, permissions: {
    manageBookings: boolean;
    viewAnalytics: boolean;
    editListings: boolean;
    managePayments: boolean;
  }) {
    const response = await api.post('/host/co-hosts/invite', {
      email,
      permissions
    });
    return response.data;
  },

  /**
   * Update co-host permissions
   */
  async updateCoHostPermissions(coHostId: string, permissions: {
    manageBookings: boolean;
    viewAnalytics: boolean;
    editListings: boolean;
    managePayments: boolean;
  }) {
    const response = await api.post(`/host/co-hosts/${coHostId}/permissions`, permissions);
    return response.data;
  },

  /**
   * Remove a co-host
   */
  async removeCoHost(coHostId: string) {
    const response = await api.delete(`/host/co-hosts/${coHostId}`);
    return response.data;
  },

  /**
   * Accept a co-host invitation
   */
  async acceptCoHostInvitation(invitationId: string) {
    const response = await api.post(`/host/co-hosts/invitations/${invitationId}/accept`);
    return response.data;
  },

  /**
   * Get host resources
   */
  async getResources(category?: string) {
    const response = await api.get('/host/resources', {
      params: category ? { category } : undefined
    });
    return response.data;
  }
};
