'use client';

import React, { useState, useEffect, useCallback, createContext, useContext, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'admin';
  profile_picture_url?: string;
  business_name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to set cookies for middleware
const setCookie = (name: string, value: string, days = 7) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const refreshInterval = useRef<NodeJS.Timeout | null>(null);

  const login = useCallback((t: string, u: User) => {
    setToken(t);
    setUser(u);
    localStorage.setItem('bnb_user', JSON.stringify(u));
    localStorage.setItem('bnb_token', t);

    // Set cookies for middleware access
    setCookie('bnb_token', t);
    setCookie('bnb_user', JSON.stringify(u));
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post('http://localhost:5000/api/v1/auth/logout', {}, { withCredentials: true });
    } catch (e) {
      // Silently handle logout error
    }
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_user');
    deleteCookie('bnb_token');
    deleteCookie('bnb_user');

    setUser(null);
    setToken(null);
    if (refreshInterval.current) clearInterval(refreshInterval.current);
    router.push('/login');
  }, [router]);

  const refreshToken = useCallback(async () => {
    try {
      const currentToken = localStorage.getItem('bnb_token');
      // If we don't have a token, we still try the refresh endpoint because it uses HttpOnly cookies
      
      const res = await axios.post('http://localhost:5000/api/v1/auth/refresh-token', 
        { refreshToken: currentToken }, // Optional, backend also checks cookies
        { withCredentials: true }
      );

      const { accessToken } = res.data;
      setToken(accessToken);
      localStorage.setItem('bnb_token', accessToken);
      setCookie('bnb_token', accessToken);
      return accessToken;
    } catch (e) {
      // If refresh fails and we were logged in, logout
      if (localStorage.getItem('bnb_token')) {
        logout();
      }
      return null;
    }
  }, [logout]);

  // Initial Hydration & Auto-Login Logic
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = localStorage.getItem('bnb_user');
      const storedToken = localStorage.getItem('bnb_token');

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
        // Refresh to get a fresh token
        await refreshToken();
      } else {
        // Try refreshing even without local storage (might have HttpOnly cookie)
        const newToken = await refreshToken();
        if (newToken) {
          // If refresh succeeded, we need to fetch user profile if not in storage
          // But for now, refreshToken backend returns just token.
          // Ideally, it should return user too if we want full auto-login from cookies only.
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
      }, 14 * 60 * 1000); // Every 14 mins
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
