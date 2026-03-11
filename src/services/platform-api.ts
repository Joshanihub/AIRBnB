/**
 * Platform API Service
 * Frontend service for new platform features
 */

import api from './api';

// ==================== SMART PRICING ====================

export const smartPricingAPI = {
  getSuggestion: async (roomId: number, checkIn: string, checkOut: string) => {
    const response = await api.get(`/platform/pricing/suggest/${roomId}`, {
      params: { checkIn, checkOut }
    });
    return response.data;
  },

  getMarketData: async (location: string, checkIn: string, checkOut: string) => {
    const response = await api.get('/platform/pricing/market', {
      params: { location, checkIn, checkOut }
    });
    return response.data;
  },

  setOverride: async (roomId: number, price: number, reason?: string) => {
    const response = await api.post('/platform/pricing/override', {
      roomId, price, reason
    });
    return response.data;
  },

  toggleSmartPricing: async (roomId: number, enabled: boolean) => {
    const response = await api.post('/platform/pricing/toggle-smart', {
      roomId, enabled
    });
    return response.data;
  },
};

// ==================== PROTECTION ====================

export const protectionAPI = {
  getCoverage: async (bookingId: number) => {
    const response = await api.get(`/platform/protection/coverage/${bookingId}`);
    return response.data;
  },

  submitClaim: async (data: {
    bookingId: number;
    type: string;
    amount: number;
    currency?: string;
    description: string;
    evidenceUrls?: string[];
  }) => {
    const response = await api.post('/platform/protection/claims', data);
    return response.data;
  },

  getClaims: async (status?: string) => {
    const response = await api.get('/platform/protection/claims', {
      params: { status }
    });
    return response.data;
  },

  createDispute: async (bookingId: number, issue: string, details: string) => {
    const response = await api.post('/platform/protection/disputes', {
      bookingId, issue, details
    });
    return response.data;
  },
};

// ==================== EMERGENCY ====================

export const emergencyAPI = {
  report: async (data: {
    type: 'safety' | 'medical' | 'security' | 'property' | 'other';
    urgency: 'low' | 'medium' | 'high' | 'critical';
    location?: string;
    coordinates?: { lat: number; lng: number };
    description: string;
    bookingId?: number;
  }) => {
    const response = await api.post('/platform/emergency/report', data);
    return response.data;
  },

  getContacts: async () => {
    const response = await api.get('/platform/emergency/contacts');
    return response.data;
  },

  addContact: async (data: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary?: boolean;
  }) => {
    const response = await api.post('/platform/emergency/contacts', data);
    return response.data;
  },

  deleteContact: async (contactId: number) => {
    const response = await api.delete(`/platform/emergency/contacts/${contactId}`);
    return response.data;
  },

  shareLocation: async (lat: number, lng: number, duration?: number) => {
    const response = await api.post('/platform/emergency/share-location', {
      lat, lng, duration
    });
    return response.data;
  },

  getHelpline: async () => {
    const response = await api.get('/platform/emergency/helpline');
    return response.data;
  },

  getAlerts: async (location?: string) => {
    const response = await api.get('/platform/emergency/alerts', {
      params: { location }
    });
    return response.data;
  },
};

// ==================== ANTI-DISCRIMINATION ====================

export const antiDiscriminationAPI = {
  getPolicy: async () => {
    const response = await api.get('/platform/anti-discrimination/policy');
    return response.data;
  },

  report: async (data: {
    reportedUserId: number;
    bookingId?: number;
    type: string;
    description: string;
    evidence?: string[];
  }) => {
    const response = await api.post('/platform/anti-discrimination/report', data);
    return response.data;
  },

  getRecourse: async (bookingId: number) => {
    const response = await api.get(`/platform/anti-discrimination/recourse/${bookingId}`);
    return response.data;
  },

  getInstantBookIncentives: async (hostId: number) => {
    const response = await api.get(`/platform/anti-discrimination/instant-book-incentives/${hostId}`);
    return response.data;
  },
};

// ==================== GDPR ====================

export const gdprAPI = {
  recordConsent: async (consentType: string, granted: boolean) => {
    const response = await api.post('/platform/gdpr/consent', {
      consentType, granted
    });
    return response.data;
  },

  revokeConsent: async (consentType: string) => {
    const response = await api.post('/platform/gdpr/consent/revoke', {
      consentType
    });
    return response.data;
  },

  getConsents: async () => {
    const response = await api.get('/platform/gdpr/consents');
    return response.data;
  },

  requestDataExport: async () => {
    const response = await api.post('/platform/gdpr/export');
    return response.data;
  },

  getExportStatus: async () => {
    const response = await api.get('/platform/gdpr/export/status');
    return response.data;
  },

  requestAccountDeletion: async (reason?: string) => {
    const response = await api.post('/platform/gdpr/delete', { reason });
    return response.data;
  },

  confirmDeletion: async (token: string) => {
    const response = await api.post('/platform/gdpr/delete/confirm', { token });
    return response.data;
  },

  cancelDeletion: async () => {
    const response = await api.post('/platform/gdpr/delete/cancel');
    return response.data;
  },

  getPrivacyPolicy: async () => {
    const response = await api.get('/platform/gdpr/privacy-policy');
    return response.data;
  },

  getTerms: async () => {
    const response = await api.get('/platform/gdpr/terms');
    return response.data;
  },
};

// ==================== ACHIEVEMENTS ====================

export const achievementsAPI = {
  getAll: async () => {
    const response = await api.get('/platform/achievements');
    return response.data;
  },

  getMy: async () => {
    const response = await api.get('/platform/achievements/me');
    return response.data;
  },

  getProgress: async () => {
    const response = await api.get('/platform/achievements/progress');
    return response.data;
  },

  checkAndAward: async () => {
    const response = await api.post('/platform/achievements/check');
    return response.data;
  },

  getLeaderboard: async (category: 'bookings' | 'reviews' | 'rating' = 'bookings', limit: number = 10) => {
    const response = await api.get('/platform/achievements/leaderboard', {
      params: { category, limit }
    });
    return response.data;
  },

  getHostProfile: async (hostId: number) => {
    const response = await api.get(`/platform/achievements/host/${hostId}`);
    return response.data;
  },
};

const platformAPI = {
  smartPricing: smartPricingAPI,
  protection: protectionAPI,
  emergency: emergencyAPI,
  antiDiscrimination: antiDiscriminationAPI,
  gdpr: gdprAPI,
  achievements: achievementsAPI,
};

export default platformAPI;