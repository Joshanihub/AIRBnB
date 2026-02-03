import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, apiClient } from '../config/api';
import { authAPI } from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const refreshTimer = useRef(null);

  const performLogout = useCallback(async () => {
    try {
      const rt = await AsyncStorage.getItem('refreshToken');
      if (rt) {
        // Optional: notify backend about logout
        await authAPI.logout({ refreshToken: rt }).catch(() => {});
      }
    } catch (e) {
      console.error('Logout error:', e);
    }

    setToken(null);
    setUser(null);
    setRefreshToken(null);
    if (refreshTimer.current) clearInterval(refreshTimer.current);

    // We keep 'hasLaunched' to know they are no longer a "first time" user
    await AsyncStorage.multiRemove(['user', 'token', 'refreshToken']);
  }, []);

  const performRefresh = useCallback(async (existingRT) => {
    try {
      const rt = existingRT || await AsyncStorage.getItem('refreshToken');
      if (!rt) {
        console.log('No refresh token available for refresh');
        return null;
      }

      console.log('🔄 Attempting token refresh to:', API_URL);
      const res = await authAPI.refresh(rt);
      const { accessToken } = res.data;

      if (!accessToken) {
        throw new Error('No access token returned from refresh');
      }

      setToken(accessToken);
      await AsyncStorage.setItem('token', accessToken);
      console.log('✅ Token refresh successful');

      return accessToken;
    } catch (error) {
      console.error('❌ Token refresh error:', error.message || error);
      console.error('🔍 Full error details:', error);
      
      // If refresh fails, we only logout if it's a "real" error (not network)
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        console.log('Refresh token invalid, logging out');
        await performLogout();
      } else if (!error.response) {
        // Network error - don't logout, just return null
        console.log('🌐 Network error during refresh, keeping current session');
        console.log('💡 Check if backend server is running and accessible');
      }
      return null;
    }
  }, [performLogout]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const hasLaunched = await AsyncStorage.getItem('hasLaunched');
        if (!hasLaunched) {
          setIsFirstTime(true);
          await AsyncStorage.setItem('hasLaunched', 'true');
        }

        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('token');
        const storedRT = await AsyncStorage.getItem('refreshToken');

        if (storedToken && storedUser) {
          // Optimistically set the user and token from storage for immediate UI response
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
          setRefreshToken(storedRT);

          // Verify/Refresh in background without blocking the UI
          performRefresh(storedRT);
        }
      } catch (e) {
        console.error('Auth Init Error', e);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []); // Only once on mount

  // Setup refresh timer
  useEffect(() => {
    if (token) {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
      refreshTimer.current = setInterval(() => {
        performRefresh();
      }, 14 * 60 * 1000); // 14 mins
    }
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [token, performRefresh]);

  const login = async (_token, _refreshToken, _user) => {
    if (!_token || !_user) {
      throw new Error('Token and user are required for login');
    }
    
    setToken(_token);
    setRefreshToken(_refreshToken);
    setUser(_user);
    setIsFirstTime(false);

    await AsyncStorage.setItem('token', _token);
    if (_refreshToken) {
      await AsyncStorage.setItem('refreshToken', _refreshToken);
    }
    await AsyncStorage.setItem('user', JSON.stringify(_user));
    await AsyncStorage.setItem('hasLaunched', 'true');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isFirstTime,
      login,
      logout: performLogout,
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
