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
    try {
      const adminToken = localStorage.getItem('admin_token');
      const adminUserStr = localStorage.getItem('admin_user');

      const token = adminToken || localStorage.getItem('bnb_token');
      const userStr = adminUserStr || localStorage.getItem('bnb_user');

      if (!token) {
        router.push('/super-admin-login');
        return;
      }

      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          if (userData.role === 'super_admin' || userData.role === 'SUPER_ADMIN') {
            setUser(userData);
            setLoading(false);
            return;
          } else {
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');
            localStorage.removeItem('bnb_token');
            localStorage.removeItem('bnb_user');
            router.push('/super-admin-login');
            return;
          }
        } catch (e) {
          localStorage.removeItem('admin_user');
          localStorage.removeItem('bnb_user');
        }
      }

      // We have a token but no resolvable user payload for super admin context.
      setLoading(false);
    } catch (error) {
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
