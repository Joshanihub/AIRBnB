'use client';

import { useEffect, useMemo, useState } from 'react';
import api from '@/services/api';

type Overview = {
  users?: { total?: number; hosts?: number; clients?: number; superAdmins?: number };
  properties?: { total?: number; active?: number };
  bookings?: { total?: number; pending?: number; completed?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/auth/super-admin/overview');
        setOverview(response.data?.data || response.data);
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const cards = useMemo(() => {
    if (!overview) return [];
    return [
      { label: 'Total Users', value: overview.users?.total || 0 },
      { label: 'Total Hosts', value: overview.users?.hosts || 0 },
      { label: 'Total Clients', value: overview.users?.clients || 0 },
      { label: 'Total Properties', value: overview.properties?.total || 0 },
      { label: 'Active Properties', value: overview.properties?.active || 0 },
      { label: 'Total Bookings', value: overview.bookings?.total || 0 },
      { label: 'Pending Bookings', value: overview.bookings?.pending || 0 },
      { label: 'Completed Bookings', value: overview.bookings?.completed || 0 },
      { label: 'Active Subscriptions', value: overview.subscriptions?.active || 0 },
      { label: 'Revenue', value: `${overview.revenue?.currency || 'USD'} ${overview.revenue?.total || 0}` },
    ];
  }, [overview]);

  if (loading) return <div className="text-gray-300">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Platform Analytics</h1>
        <p className="text-gray-400 mt-2">Live platform rollup from super-admin metrics.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-gray-800 border border-gray-700 rounded-lg p-5">
            <div className="text-sm text-gray-400">{card.label}</div>
            <div className="text-2xl text-white font-semibold mt-2">{card.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
