/**
 * Admin Dashboard Page
 * Main entry point for Super Admin interface
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SuperAdminDashboard from '@/components/admin/SuperAdminDashboard';
import { useGatekeeperShortcut } from '@/components/admin/HiddenAdminLogin';

export default function AdminDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const { GatekeeperComponent } = useGatekeeperShortcut();

  const checkAuthentication = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const user = localStorage.getItem('admin_user');

      if (!token || !user) {
        router.push('/');
        return;
      }

      // Verify token with backend
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${apiBase}/admin/verify-token`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        router.push('/');
        return;
      }

      setIsAuthenticated(true);
    } catch (error) {
      console.error('Authentication check failed:', error);
      localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
      router.push('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkAuthentication();
  }, [checkAuthentication]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-bnb-accent border-t-transparent animate-spin" />
          <p className="text-bnb-silver text-sm">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-center glass-panel rounded-2xl p-10 border border-bnb-silver/10 max-w-sm">
          <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-bnb-cream mb-2">Access Denied</h1>
          <p className="text-bnb-silver/60 text-sm">You must be authenticated to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SuperAdminDashboard />
      <GatekeeperComponent />
    </>
  );
}
