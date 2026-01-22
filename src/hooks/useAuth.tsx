'use client';

import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';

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
  logout: (reason?: 'manual' | 'timeout') => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeoutMinutes] = useState(5);
  const router = useRouter();

  const logout = useCallback((reason: 'manual' | 'timeout' = 'manual') => {
    // 1. Clear ALL related storage
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_user');

    // 2. Wipe state
    setUser(null);
    setToken(null);

    // 3. Force redirection with security context
    if (reason === 'timeout') {
      window.location.href = '/login?reason=timeout';
    } else {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    const storedToken = localStorage.getItem('bnb_token');
    const storedUser = localStorage.getItem('bnb_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as User);
      } catch (e) {
        console.error('Session hydration failed');
        logout();
      }
    }
    setIsLoading(false);
  }, [logout]);

  // Admin Inactivity Monitor
  useEffect(() => {
    if (!token || !user || user.role !== 'admin') return;

    let inactivityTimer: NodeJS.Timeout;

    const resetTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        logout('timeout');
      }, timeoutMinutes * 60 * 1000);
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [token, user, timeoutMinutes, logout]);

  return (
    <AuthContext.Provider value={{ user, token, login: (t, u) => { setToken(t); setUser(u); }, logout, isLoading }}>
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
