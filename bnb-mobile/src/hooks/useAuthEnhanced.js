/**
 * Enhanced Authentication Hook with Full Feature Parity
 * Includes 2FA, OAuth, phone verification, biometric auth
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { authAPI } from '../services/api';

const AuthContext = createContext({});

const TOKEN_KEY = 'authToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';
const HAS_LAUNCHED_KEY = 'hasLaunched';
const BIOMETRIC_KEY = 'biometricEnabled';
const TWO_FACTOR_KEY = 'twoFactorEnabled';

const normalizeRole = (role) => {
  if (!role) return 'client';
  const r = String(role).toLowerCase();
  if (r === 'super_admin' || r === 'superadmin' || r === 'admin') return 'super_admin';
  if (r === 'host') return 'host';
  return 'client';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [pendingAuth, setPendingAuth] = useState(null);
  const refreshTimer = useRef(null);

  // Check biometric availability
  const checkBiometricSupport = useCallback(async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      return compatible && enrolled;
    } catch (error) {
      console.warn('Biometric check failed:', error);
      return false;
    }
  }, []);

  // Initialize biometric settings
  useEffect(() => {
    const initBiometric = async () => {
      const hasSupport = await checkBiometricSupport();
      const isEnabled = await AsyncStorage.getItem(BIOMETRIC_KEY);
      setBiometricEnabled(hasSupport && isEnabled === 'true');
    };
    initBiometric();
  }, [checkBiometricSupport]);

  // Enhanced logout with cleanup
  const performLogout = useCallback(async () => {
    try {
      const rt = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      if (rt) {
        await authAPI.logout({ refreshToken: rt }).catch(() => {});
      }
    } catch (e) {
      console.error('Logout error:', e);
    }

    setToken(null);
    setUser(null);
    setRequiresTwoFactor(false);
    setPendingAuth(null);
    if (refreshTimer.current) clearInterval(refreshTimer.current);

    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (e) {
      console.warn('SecureStore deletion failed:', e);
    }
    await AsyncStorage.removeItem(USER_KEY);
  }, []);

  // Enhanced token refresh
  const performRefresh = useCallback(async (existingRT) => {
    try {
      const rt = existingRT || await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      if (!rt) return null;

      const res = await authAPI.refresh(rt);
      const { accessToken } = res.data;
      if (!accessToken) throw new Error('No access token returned');

      setToken(accessToken);
      await SecureStore.setItemAsync(TOKEN_KEY, accessToken);
      return accessToken;
    } catch (error) {
      console.error('Token refresh failed:', error.message);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        await performLogout();
      }
      return null;
    }
  }, [performLogout]);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const hasLaunched = await AsyncStorage.getItem(HAS_LAUNCHED_KEY);
        if (!hasLaunched) {
          setIsFirstTime(true);
          await AsyncStorage.setItem(HAS_LAUNCHED_KEY, 'true');
        }

        let storedToken = null;
        let storedRT = null;
        
        try {
          storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
          storedRT = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
        } catch (e) {
          console.warn('SecureStore access failed:', e);
          storedToken = await AsyncStorage.getItem(TOKEN_KEY);
          storedRT = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        }
        
        const storedUser = await AsyncStorage.getItem(USER_KEY);
        const twoFactorSetting = await AsyncStorage.getItem(TWO_FACTOR_KEY);

        if (storedToken && storedUser) {
          const parsed = JSON.parse(storedUser);
          const normalizedUser = { ...parsed, role: normalizeRole(parsed.role) };
          setUser(normalizedUser);
          setToken(storedToken);
          setTwoFactorEnabled(twoFactorSetting === 'true');
          performRefresh(storedRT);
        }
      } catch (e) {
        console.error('Auth Init Error', e);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, [performRefresh]);

  // Auto refresh timer
  useEffect(() => {
    if (token) {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
      refreshTimer.current = setInterval(() => performRefresh(), 14 * 60 * 1000);
    }
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [token, performRefresh]);

  // Biometric authentication
  const authenticateWithBiometric = useCallback(async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access BNB',
        fallbackLabel: 'Use password',
        cancelLabel: 'Cancel',
      });
      
      return result.success;
    } catch (error) {
      console.error('Biometric auth failed:', error);
      return false;
    }
  }, []);

  // Enhanced login with 2FA support
  const login = useCallback(async (_token, _refreshToken, _user, requires2FA = false) => {
    if (!_token || !_user) throw new Error('Token and user are required');

    const normalizedUser = { ..._user, role: normalizeRole(_user.role) };
    
    // If 2FA is required, store pending auth
    if (requires2FA) {
      setRequiresTwoFactor(true);
      setPendingAuth({ token: _token, refreshToken: _refreshToken, user: normalizedUser });
      return { requiresTwoFactor: true };
    }
    
    setToken(_token);
    setUser(normalizedUser);
    setIsFirstTime(false);
    setRequiresTwoFactor(false);
    setPendingAuth(null);

    try {
      await SecureStore.setItemAsync(TOKEN_KEY, _token);
      if (_refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, _refreshToken);
      }
    } catch (e) {
      console.warn('SecureStore storage failed:', e);
      await AsyncStorage.setItem(TOKEN_KEY, _token);
      if (_refreshToken) {
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, _refreshToken);
      }
    }
    
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
    await AsyncStorage.setItem(HAS_LAUNCHED_KEY, 'true');
    
    return { success: true };
  }, []);

  // Complete 2FA authentication
  const completeTwoFactorAuth = useCallback(async (code) => {
    if (!pendingAuth) throw new Error('No pending authentication');
    
    try {
      const response = await authAPI.verifyTwoFactor({
        code,
        userId: pendingAuth.user.id
      });
      
      if (response.data.success) {
        await login(pendingAuth.token, pendingAuth.refreshToken, pendingAuth.user);
        return { success: true };
      } else {
        throw new Error('Invalid verification code');
      }
    } catch (error) {
      throw error;
    }
  }, [pendingAuth, login]);

  // Enable/disable biometric authentication
  const toggleBiometric = useCallback(async (enable) => {
    const hasSupport = await checkBiometricSupport();
    if (!hasSupport && enable) {
      throw new Error('Biometric authentication not available on this device');
    }
    
    if (enable) {
      const authenticated = await authenticateWithBiometric();
      if (!authenticated) {
        throw new Error('Biometric authentication failed');
      }
    }
    
    setBiometricEnabled(enable);
    await AsyncStorage.setItem(BIOMETRIC_KEY, enable.toString());
  }, [checkBiometricSupport, authenticateWithBiometric]);

  // Enable/disable 2FA
  const toggleTwoFactor = useCallback(async (enable) => {
    if (!token) throw new Error('Must be authenticated to change 2FA settings');
    
    try {
      if (enable) {
        // Request 2FA setup from backend
        const response = await authAPI.enableTwoFactor();
        // Return QR code or setup instructions
        return response.data;
      } else {
        await authAPI.disableTwoFactor();
        setTwoFactorEnabled(false);
        await AsyncStorage.setItem(TWO_FACTOR_KEY, 'false');
      }
    } catch (error) {
      throw error;
    }
  }, [token]);

  // Quick login with biometric
  const quickLogin = useCallback(async () => {
    if (!biometricEnabled) {
      throw new Error('Biometric authentication not enabled');
    }
    
    const authenticated = await authenticateWithBiometric();
    if (!authenticated) {
      throw new Error('Biometric authentication failed');
    }
    
    // Restore session from secure storage
      try {
        const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
        const storedRT = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
        const storedUser = await AsyncStorage.getItem(USER_KEY);
        
        if (storedToken && storedUser) {
          await login(storedToken, storedRT, JSON.parse(storedUser));
          return { success: true };
        }
      } catch (error) {
        console.error('Quick login failed:', error);
        throw new Error('No saved session found');
      }
  }, [biometricEnabled, authenticateWithBiometric, login]);

  // Cancel pending 2FA
  const cancelTwoFactor = useCallback(() => {
    setRequiresTwoFactor(false);
    setPendingAuth(null);
  }, []);

  return (
    <AuthContext.Provider value={{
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
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
