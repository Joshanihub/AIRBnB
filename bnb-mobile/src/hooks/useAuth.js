import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

const AuthContext = createContext({});

const TOKEN_KEY = 'authToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';
const HAS_LAUNCHED_KEY = 'hasLaunched';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const refreshTimer = useRef(null);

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
    if (refreshTimer.current) clearInterval(refreshTimer.current);

    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (e) {
      console.warn('SecureStore deletion failed:', e);
    }
    await AsyncStorage.removeItem(USER_KEY);
  }, []);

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
          // Fallback to AsyncStorage for tokens if SecureStore fails
          storedToken = await AsyncStorage.getItem(TOKEN_KEY);
          storedRT = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        }
        
        const storedUser = await AsyncStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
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

  useEffect(() => {
    if (token) {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
      refreshTimer.current = setInterval(() => performRefresh(), 14 * 60 * 1000);
    }
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [token, performRefresh]);

  const login = async (_token, _refreshToken, _user) => {
    if (!_token || !_user) throw new Error('Token and user are required');
    
    setToken(_token);
    setUser(_user);
    setIsFirstTime(false);

    try {
      await SecureStore.setItemAsync(TOKEN_KEY, _token);
      if (_refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, _refreshToken);
      }
    } catch (e) {
      console.warn('SecureStore storage failed:', e);
      // Fallback to AsyncStorage
      await AsyncStorage.setItem(TOKEN_KEY, _token);
      if (_refreshToken) {
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, _refreshToken);
      }
    }
    
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(_user));
    await AsyncStorage.setItem(HAS_LAUNCHED_KEY, 'true');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isFirstTime,
      login,
      logout: performLogout,
      isSuperAdmin: user?.role === 'SUPER_ADMIN',
      isHost: user?.role === 'HOST',
      isClient: user?.role === 'CLIENT',
      isAdmin: user?.role === 'SUPER_ADMIN'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
