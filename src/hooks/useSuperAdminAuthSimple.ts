'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'SUPER_ADMIN' | 'host' | 'client';
}

export function useSuperAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    console.log('🔍 Simple Super Admin auth check...');
    
    try {
      // Check for admin tokens first (from hidden admin login)
      const adminToken = localStorage.getItem('admin_token');
      const adminUserStr = localStorage.getItem('admin_user');
      
      console.log('🔑 Admin Token:', adminToken ? 'EXISTS' : 'MISSING');
      console.log('👤 Admin User:', adminUserStr ? 'EXISTS' : 'MISSING');
      
      // Fall back to regular tokens if admin tokens not found
      const token = adminToken || localStorage.getItem('bnb_token');
      const userStr = adminUserStr || localStorage.getItem('bnb_user');
      
      console.log('🔑 Final Token:', token ? 'EXISTS' : 'MISSING');
      console.log('👤 Final User:', userStr ? 'EXISTS' : 'MISSING');
      
      if (!token) {
        console.log('❌ No token found, redirecting to Super Admin login');
        router.push('/super-admin-login');
        return;
      }

      console.log('👤 User data found:', !!userStr);
      
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          console.log('👤 Parsed user role:', userData.role);
          console.log('👤 Full user data:', userData);
          
          if (userData.role === 'super_admin' || userData.role === 'SUPER_ADMIN') {
            console.log('✅ Super Admin authenticated from cache');
            setUser(userData);
            setLoading(false);
            return;
          } else {
            console.log('❌ User is not Super Admin:', userData.role);
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');
            localStorage.removeItem('bnb_token');
            localStorage.removeItem('bnb_user');
            router.push('/super-admin-login');
            return;
          }
        } catch (e) {
          console.error('❌ Failed to parse user data:', e);
        }
      }

      // Only try server verification if we have a token but no user data
      if (token && !userStr) {
        console.log('🔄 Verifying with server...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); //3 second timeout

        try {
          const response = await fetch('/api/v1/auth/me', {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
          }

          const serverUserData = await response.json();
          console.log('👤 Server user role:', serverUserData.user?.role);
          
          if (serverUserData.user?.role === 'super_admin') {
            localStorage.setItem('bnb_user', JSON.stringify(serverUserData.user));
            setUser(serverUserData.user);
          } else {
            console.log('❌ Server says user is not Super Admin:', serverUserData.user?.role);
            localStorage.removeItem('bnb_token');
            localStorage.removeItem('bnb_user');
            router.push('/super-admin-login');
            return;
          }
        } catch (error) {
          clearTimeout(timeoutId);
          if (error.name === 'AbortError') {
            console.log('⏰ Server verification timed out');
            // If we have cached data that says we're super admin, use it
            if (userStr) {
              const userData = JSON.parse(userStr);
              if (userData.role === 'super_admin') {
                setUser(userData);
                return;
              }
            }
          }
          throw error;
        }
      }

      // If we have valid user data, set it immediately
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          if (userData.role === 'super_admin' || userData.role === 'SUPER_ADMIN') {
            console.log('✅ Using cached user data');
            setUser(userData);
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error('❌ Failed to parse user data:', e);
        }
      }

      // If we reach here without returning, there's no valid user data
      console.log('❌ No valid user data found');
      setLoading(false);
    } catch (error) {
      console.error('❌ Auth check failed:', error);
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      localStorage.removeItem('bnb_token');
      localStorage.removeItem('bnb_user');
      router.push('/super-admin-login');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    console.log('🚪 Logging out...');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('bnb_refresh_token');
    setUser(null);
    router.push('/super-admin-login');
  };

  return {
    user,
    loading,
    logout,
    checkAuth,
    hasAccess: !!user
  };
}
