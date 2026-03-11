 'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User, Role } from '@/types';

const normalizeRole = (role: string | Role): Role => {
  const r = String(role).toLowerCase();
  if (r === 'super_admin' || r === 'superadmin' || r === 'admin') return 'super_admin';
  if (r === 'host') return 'host';
  return 'client';
};

export function useSuperAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const checkAuth = useCallback(async () => {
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
          const parsed = JSON.parse(userStr) as User;
          const normalized = { ...parsed, role: normalizeRole(parsed.role as any) };
          if (normalized.role === 'super_admin') {
            setUser(normalized);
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
  }, [router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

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
