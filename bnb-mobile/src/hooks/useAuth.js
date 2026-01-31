import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshTimer = useRef(null);

  const performLogout = useCallback(async () => {
    try {
      const rt = await AsyncStorage.getItem('refreshToken');
      if (rt) {
        await axios.post(`${API_URL}/auth/logout`, { refreshToken: rt });
      }
    } catch (e) {}

    setToken(null);
    setUser(null);
    setRefreshToken(null);
    if (refreshTimer.current) clearInterval(refreshTimer.current);
    await AsyncStorage.multiRemove(['user', 'token', 'refreshToken']);
  }, []);

  const performRefresh = useCallback(async () => {
    try {
      const rt = await AsyncStorage.getItem('refreshToken');
      if (!rt) {
        // Try to refresh using the current token if no refresh token is stored
        const currentToken = await AsyncStorage.getItem('token');
        if (!currentToken) throw new Error('No tokens available');

        const res = await axios.post(`${API_URL}/auth/refresh-token`, { token: currentToken });
        const { token: accessToken } = res.data;

        setToken(accessToken);
        await AsyncStorage.setItem('token', accessToken);
        return accessToken;
      }

      const res = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken: rt });
      const { accessToken } = res.data;

      setToken(accessToken);
      await AsyncStorage.setItem('token', accessToken);
      return accessToken;
    } catch (error) {
      await performLogout();
      return null;
    }
  }, [performLogout]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('token');
        const storedRT = await AsyncStorage.getItem('refreshToken');

        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
          setRefreshToken(storedRT); // May be null
          // Try to refresh to verify token is still valid
          await performRefresh();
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
      refreshTimer.current = setInterval(() => {
        performRefresh();
      }, 14 * 60 * 1000); // 14 mins
    }
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [token, performRefresh]);

  const login = async (_token, _refreshToken, _user) => {
    setToken(_token);
    setRefreshToken(_refreshToken); // May be null/undefined
    setUser(_user);
    await AsyncStorage.setItem('token', _token);
    if (_refreshToken) {
      await AsyncStorage.setItem('refreshToken', _refreshToken);
    }
    await AsyncStorage.setItem('user', JSON.stringify(_user));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout: performLogout,
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
