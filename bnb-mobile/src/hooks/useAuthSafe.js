/**
 * Safe auth hook that handles conditional logic internally
 * Always returns the same shape and calls hooks consistently
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Try to import enhanced auth
let useAuthEnhanced = null;
try {
  const authModule = require('./useAuthEnhanced');
  useAuthEnhanced = authModule.useAuth;
} catch (e) {
  console.log('Enhanced auth not available');
}

export const useAuthSafe = () => {
  // Always call the same hooks in the same order
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [pendingAuth, setPendingAuth] = useState(null);
  const refreshTimer = useRef(null);

  // Try to use enhanced auth if available
  const enhancedAuth = useAuthEnhanced ? useAuthEnhanced() : null;

  // If enhanced auth is available, use its state
  if (enhancedAuth) {
    return enhancedAuth;
  }

  // Otherwise, provide fallback implementation
  const performLogout = useCallback(async () => {
    setToken(null);
    setUser(null);
    setRequiresTwoFactor(false);
    setPendingAuth(null);
    if (refreshTimer.current) clearInterval(refreshTimer.current);
    
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    } catch (e) {
      console.warn('Storage cleanup failed:', e);
    }
  }, []);

  const login = useCallback(async (_token, _refreshToken, _user) => {
    if (!_token || !_user) throw new Error('Token and user are required');
    
    setToken(_token);
    setUser(_user);
    setIsFirstTime(false);
    setRequiresTwoFactor(false);
    setPendingAuth(null);

    try {
      await AsyncStorage.setItem('authToken', _token);
      await AsyncStorage.setItem('user', JSON.stringify(_user));
    } catch (e) {
      console.warn('Storage failed:', e);
    }
    
    return { success: true };
  }, []);

  const completeTwoFactorAuth = useCallback(async (code) => {
    // Mock implementation
    return { success: true };
  }, []);

  const cancelTwoFactor = useCallback(() => {
    setRequiresTwoFactor(false);
    setPendingAuth(null);
  }, []);

  const toggleBiometric = useCallback(async (enable) => {
    setBiometricEnabled(enable);
    await AsyncStorage.setItem('biometricEnabled', enable.toString());
  }, []);

  const toggleTwoFactor = useCallback(async (enable) => {
    setTwoFactorEnabled(enable);
    await AsyncStorage.setItem('twoFactorEnabled', enable.toString());
  }, []);

  const quickLogin = useCallback(async () => {
    return { success: false };
  }, []);

  const authenticateWithBiometric = useCallback(async () => {
    return false;
  }, []);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const hasLaunched = await AsyncStorage.getItem('hasLaunched');
        if (!hasLaunched) {
          setIsFirstTime(true);
          await AsyncStorage.setItem('hasLaunched', 'true');
        }

        const storedToken = await AsyncStorage.getItem('authToken');
        const storedUser = await AsyncStorage.getItem('user');

        if (storedToken && storedUser) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }
      } catch (e) {
        console.error('Auth Init Error', e);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  return {
    user,
    token,
    loading,
    isFirstTime,
    biometricEnabled,
    twoFactorEnabled,
    requiresTwoFactor,
    pendingAuth,
    login,
    logout: performLogout,
    completeTwoFactorAuth,
    cancelTwoFactor,
    toggleBiometric,
    toggleTwoFactor,
    quickLogin,
    authenticateWithBiometric,
    isSuperAdmin: user?.role === 'super_admin',
    isHost: user?.role === 'host',
    isClient: user?.role === 'client',
    isAdmin: user?.role === 'super_admin'
  };
};
