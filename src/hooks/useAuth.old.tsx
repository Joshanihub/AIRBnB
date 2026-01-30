'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'admin';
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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeoutMinutes, setTimeoutMinutes] = useState(5);
  const router = useRouter();

  const login = useCallback((t: string, u: User) => {
    setToken(t);
    setUser(u);
    localStorage.setItem('bnb_token', t);
    localStorage.setItem('bnb_user', JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_user');
    setUser(null);
    setToken(null);
    router.push('/login');
  }, [router]);

  useEffect(() => {
    const storedToken = localStorage.getItem('bnb_token');
    const storedUser = localStorage.getItem('bnb_user');
    const storedTimeout = localStorage.getItem('bnb_session_timeout');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }

    if (storedTimeout) {
      setTimeoutMinutes(parseInt(storedTimeout));
    }

    setIsLoading(false);
  }, []);

  // Session Inactivity Logic
  useEffect(() => {
    if (!token || !user || user.role !== 'admin') return;

    let inactivityTimer: NodeJS.Timeout;

    const resetTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      // Convert minutes to ms
      inactivityTimer = setTimeout(() => {
        console.log('Session expired due to inactivity');
        logout();
      }, timeoutMinutes * 60 * 1000);
    };

    // Activity listeners
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => document.addEventListener(event, resetTimer));

    resetTimer();

    return () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [token, user, timeoutMinutes, logout]);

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