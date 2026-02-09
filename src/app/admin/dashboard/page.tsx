/**
 * Admin Dashboard Page
 * Main entry point for Super Admin interface
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SuperAdminDashboard from '@/components/admin/SuperAdminDashboard';
import { useGatekeeperShortcut } from '@/components/admin/HiddenAdminLogin';

export default function AdminDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const { GatekeeperComponent } = useGatekeeperShortcut();

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const user = localStorage.getItem('admin_user');

      if (!token || !user) {
        router.push('/');
        return;
      }

      // Verify token with backend
      const response = await fetch('/api/v1/admin/verify-token', {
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
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-gray-400">You must be authenticated to access this page.</p>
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
