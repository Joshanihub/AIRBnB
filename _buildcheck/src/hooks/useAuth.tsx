'use client';

import React, { useState, useEffect, useCallback, createContext, useContext, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'super_admin' | 'host';
  profile_picture_url?: string;
  preferred_language?: string;
  preferred_currency?: string;
  business_name?: string;
  business_phone?: string;
  bank_account_number?: string;
  payout_preference?: string;
  host_approved?: boolean;
  is_verified?: boolean;
  trust_score?: number;
}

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

  const logout = useCallback(async () => {
    try {
      const currentToken = localStorage.getItem('bnb_token');
      await axios.post('http://localhost:5000/api/v1/auth/logout', { token: currentToken }, { withCredentials: true });
    } catch (e) {
      // Silently handle logout error
    }
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('bnb_recognized_user');
    deleteCookie('bnb_token');
    deleteCookie('bnb_user');

    setUser(null);
    setToken(null);
    if (refreshInterval.current) clearInterval(refreshInterval.current);
    router.push('/login');
  }, [router]);

  const refreshToken = useCallback(async () => {
    try {
      const storedRefreshToken = localStorage.getItem('bnb_refresh_token');
      if (!storedRefreshToken) return null;

      const res = await axios.post('http://localhost:5000/api/v1/auth/refresh-token',
        { refreshToken: storedRefreshToken },
        { withCredentials: true }
      );

      const { accessToken } = res.data;
      setToken(accessToken);
      localStorage.setItem('bnb_token', accessToken);
      setCookie('bnb_token', accessToken);
      return accessToken;
    } catch (e) {
      // If refresh fails, logout
      localStorage.removeItem('bnb_token');
      localStorage.removeItem('bnb_refresh_token');
      localStorage.removeItem('bnb_user');
      localStorage.removeItem('bnb_recognized_user');
      deleteCookie('bnb_token');
      deleteCookie('bnb_user');
      setUser(null);
      setToken(null);
      if (refreshInterval.current) clearInterval(refreshInterval.current);
      router.push('/login');
      return null;
    }
  }, [router]);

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
            // Refresh failed, token invalid, logout
            localStorage.removeItem('bnb_token');
            localStorage.removeItem('bnb_refresh_token');
            localStorage.removeItem('bnb_user');
            localStorage.removeItem('bnb_recognized_user');
            deleteCookie('bnb_token');
            deleteCookie('bnb_user');
            setUser(null);
            setToken(null);
          }
        } catch (e) {
          console.error("Auth hydration error", e);
          // On error, clear
          localStorage.removeItem('bnb_token');
          localStorage.removeItem('bnb_refresh_token');
          localStorage.removeItem('bnb_user');
          localStorage.removeItem('bnb_recognized_user');
          deleteCookie('bnb_token');
          deleteCookie('bnb_user');
          setUser(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [refreshToken]);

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
