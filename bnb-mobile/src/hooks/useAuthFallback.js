/**
 * Fallback auth hook that's always available to avoid conditional hook issues
 */

import React from 'react';

export const useAuthFallback = () => {
  // Always return the same shape - no conditional logic
  return {
    user: null,
    token: null,
    loading: false,
    isFirstTime: false,
    biometricEnabled: false,
    twoFactorEnabled: false,
    requiresTwoFactor: false,
    pendingAuth: null,
    login: async () => ({ success: false }),
    logout: async () => {},
    completeTwoFactorAuth: async () => ({ success: false }),
    cancelTwoFactor: () => {},
    toggleBiometric: async () => {},
    toggleTwoFactor: async () => {},
    quickLogin: async () => ({ success: false }),
    authenticateWithBiometric: async () => false,
    isSuperAdmin: false,
    isHost: false,
    isClient: false,
    isAdmin: false
  };
};
