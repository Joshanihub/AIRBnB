'use client';

import React, { useState, useEffect, useCallback, createContext, useContext, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types';
import { authAPI } from '@/services/real-api';


interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to set cookies for middleware
const setCookie = (name: string, value: string, days = 7) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/;`;
};

const deleteCookie = (name: string) => {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const refreshInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const login = useCallback((t: string, rt: string, u: User) => {
    setToken(t);
    setUser(u);
    localStorage.setItem('bnb_token', t);
    localStorage.setItem('bnb_refresh_token', rt);
    localStorage.setItem('bnb_user', JSON.stringify(u));

    // Set cookies for middleware access (Important for Admin protection)
    setCookie('bnb_token', t);
    setCookie('bnb_user', JSON.stringify(u));
  }, []);

  const clearAuthState = useCallback(() => {
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('bnb_recognized_user');
    deleteCookie('bnb_token');
    deleteCookie('bnb_user');
    setUser(null);
    setToken(null);
    if (refreshInterval.current) clearInterval(refreshInterval.current);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Silently ignore logout errors; we'll still clear local state.
    }

    clearAuthState();
    router.push('/login');
  }, [clearAuthState, router]);

  const refreshToken = useCallback(async () => {
    try {
      const storedRefreshToken = localStorage.getItem('bnb_refresh_token');
      if (!storedRefreshToken) return null;

      // Use the shared auth API client so interceptors remain consistent.
      const res = await authAPI.refreshToken();
      const { accessToken } = res.data;

      setToken(accessToken);
      localStorage.setItem('bnb_token', accessToken);
      setCookie('bnb_token', accessToken);
      return accessToken;
    } catch (e: any) {
      // Align with global behavior: on 401/403, clear session and redirect to login.
      if (e?.response?.status === 401 || e?.response?.status === 403) {
        clearAuthState();
        router.push('/login');
      }
      return null;
    }
  }, [clearAuthState, router]);

  // Initial Hydration
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('bnb_user');
      const storedToken = localStorage.getItem('bnb_token');

      if (storedUser && storedToken) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
          // Try to refresh once to see if still valid
          const newToken = await refreshToken();
          if (!newToken) {
            // Refresh failed, token invalid, clear auth
            clearAuthState();
          }
        } catch (e) {
          console.error("Auth hydration error", e);
          // On error, clear
          clearAuthState();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [refreshToken, clearAuthState]);

  // Periodic Refresh
  useEffect(() => {
    if (token) {
      if (refreshInterval.current) clearInterval(refreshInterval.current);
      refreshInterval.current = setInterval(() => {
        refreshToken();
      }, 14 * 60 * 1000); // 14 mins
    }
    return () => {
      if (refreshInterval.current) clearInterval(refreshInterval.current);
    };
  }, [token, refreshToken]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
