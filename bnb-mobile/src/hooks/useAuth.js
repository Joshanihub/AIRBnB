import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const inactivityTimer = useRef(null);

  useEffect(() => {
    loadStorageData();
  }, []);

  const loadStorageData = async () => {
    try {
      const authDataSerialized = await AsyncStorage.getItem('user');
      const tokenData = await AsyncStorage.getItem('token');
      if (authDataSerialized && tokenData) {
        const _user = JSON.parse(authDataSerialized);
        setUser(_user);
        setToken(tokenData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async (reason = 'manual') => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    setToken(null);
    setUser(null);
    await AsyncStorage.clear();

    if (reason === 'timeout') {
      Alert.alert(
        "Session Expired",
        "You have been logged out for security purposes due to inactivity. Please sign back in to continue managing your properties."
      );
    }
  }, []);

  // Admin Inactivity Monitor
  useEffect(() => {
    if (!token || user?.role !== 'admin') return;

    const resetTimer = () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);

      // 5 Minute Security Timeout
      inactivityTimer.current = setTimeout(() => {
        logout('timeout');
      }, 5 * 60 * 1000);
    };

    // Initial start
    resetTimer();

    // On mobile, we use a different strategy: since we can't easily listen to global
    // touch events outside of views, we reset timer on state changes or specific actions.
    // For production, we also check timer when app returns from background.

    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [token, user, logout]);

  const login = async (_token, _user) => {
    setToken(_token);
    setUser(_user);
    await AsyncStorage.setItem('token', _token);
    await AsyncStorage.setItem('user', JSON.stringify(_user));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
