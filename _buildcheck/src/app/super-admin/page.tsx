'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';

type Overview = {
  users?: { total?: number; hosts?: number; clients?: number; superAdmins?: number };
  properties?: { total?: number; active?: number };
  bookings?: { total?: number; pending?: number; completed?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

export default function SuperAdminDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/auth/super-admin/overview');
        setOverview(response.data?.data || response.data);
        setError('');
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Failed to load platform overview');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const stats = useMemo(() => {
    if (!overview) return [];
    return [
      { label: 'Revenue', value: `${overview.revenue?.currency || 'USD'} ${overview.revenue?.total || 0}` },
      { label: 'Total Users', value: overview.users?.total || 0 },
      { label: 'Hosts', value: overview.users?.hosts || 0 },
      { label: 'Active Properties', value: overview.properties?.active || 0 },
      { label: 'Pending Bookings', value: overview.bookings?.pending || 0 },
      { label: 'Active Subscriptions', value: overview.subscriptions?.active || 0 },
    ];
  }, [overview]);

  if (loading) return <div className="text-gray-300">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Platform Overview</h1>
        <p className="text-gray-400 mt-2">Single-pane operational summary for super admin.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-gray-800 border border-gray-700 rounded-lg p-5">
            <div className="text-sm text-gray-400">{stat.label}</div>
            <div className="text-2xl text-white font-semibold mt-2">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Link href="/super-admin/hosts?status=pending" className="p-3 rounded border border-yellow-500/30 bg-yellow-900/10 text-yellow-200">Review pending hosts</Link>
          <Link href="/super-admin/payments?status=failed" className="p-3 rounded border border-red-500/30 bg-red-900/10 text-red-200">Investigate failed payments</Link>
          <Link href="/super-admin/audit-logs" className="p-3 rounded border border-blue-500/30 bg-blue-900/10 text-blue-200">View audit logs</Link>
          <Link href="/super-admin/users" className="p-3 rounded border border-green-500/30 bg-green-900/10 text-green-200">Manage users</Link>
        </div>
      </div>
    </div>
  );
}
