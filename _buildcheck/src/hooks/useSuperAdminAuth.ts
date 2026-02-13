'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'host' | 'client';
}

export function useSuperAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    console.log('🔍 Super Admin auth check starting...');
    
    try {
      const token = localStorage.getItem('bnb_token'); // Use the same cookie name as middleware
      console.log('🔑 Token found:', !!token);
      
      if (!token) {
        console.log('❌ No token found, redirecting to login');
        router.push('/login');
        return;
      }

      // Check if user data is stored in localStorage (fallback from cookies)
      const userStr = localStorage.getItem('bnb_user');
      console.log('👤 User data found:', !!userStr);
      let userData: User | null = null;

      if (userStr) {
        try {
          const parsed = JSON.parse(userStr);
          if (parsed && typeof parsed === 'object' && 'role' in parsed && typeof parsed.role === 'string') {
            if (parsed.role === 'super_admin') {
              userData = parsed as User;
              console.log('👤 Parsed user role:', userData.role);
            } else {
              console.error('❌ Access denied: Cached user is not a Super Admin');
              localStorage.removeItem('bnb_token');
              localStorage.removeItem('bnb_user');
              router.push('/login');
              return;
            }
          }
        } catch (e) {
          console.error('❌ Failed to parse user data:', e);
        }
      }

      // If we have valid user data, set it immediately
      if (userData && userData.role === 'super_admin') {
        console.log('✅ Using cached user data');
        setUser(userData);
        setLoading(false);
        return;
      }

      console.log('🔄 Verifying token with server...');
      // Otherwise, verify token with server
      const response = await fetch('/api/v1/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        console.log('❌ Token validation failed:', response.status);
        throw new Error('Token validation failed');
      }

      const serverUserData = await response.json() as User;
      console.log('👤 Server user role:', serverUserData.role);

      if (serverUserData.role !== 'super_admin') {
        console.error('❌ Access denied: User role is not Super Admin');
        localStorage.removeItem('bnb_token');
        localStorage.removeItem('bnb_user');
        router.push('/login');
        return;
      }

      // Store user data for future checks
      localStorage.setItem('bnb_user', JSON.stringify(serverUserData));
      setUser(serverUserData);
      console.log('✅ Super Admin auth successful');
    } catch (error) {
      console.error('❌ Auth check failed:', error);
      localStorage.removeItem('bnb_token');
      localStorage.removeItem('bnb_user');
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('bnb_token');
      if (token) {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('bnb_token');
      localStorage.removeItem('bnb_user');
      setUser(null);
      router.push('/login');
    }
  };

  return {
    user,
    loading,
    logout,
    checkAuth
  };
}
