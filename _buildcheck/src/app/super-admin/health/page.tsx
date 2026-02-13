'use client';

import { useEffect, useMemo, useState } from 'react';
import api from '@/services/api';

type Overview = {
  users?: { total?: number };
  bookings?: { total?: number; pending?: number };
  properties?: { total?: number; active?: number };
  revenue?: { total?: number; currency?: string };
  subscriptions?: { active?: number };
};

type Payment = { status: string };

export default function SystemHealthPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [overviewRes, paymentsRes] = await Promise.all([
        api.get('/auth/super-admin/overview'),
        api.get('/auth/super-admin/payments?limit=100')
      ]);
      setOverview(overviewRes.data?.data || overviewRes.data);
      setPayments((paymentsRes.data?.data || paymentsRes.data)?.payments || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load system health');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  const failedPayments = useMemo(() => payments.filter((p) => p.status === 'failed').length, [payments]);

  if (loading) return <div className="text-gray-300">Loading system health...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">System Health</h1>
          <p className="text-gray-400 mt-2">Operational pulse of users, bookings, payments, and inventory.</p>
        </div>
        <button onClick={load} className="px-4 py-2 rounded bg-blue-500 text-white text-sm">Refresh</button>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Metric label="Total Users" value={overview?.users?.total || 0} />
        <Metric label="Total Bookings" value={overview?.bookings?.total || 0} />
        <Metric label="Pending Bookings" value={overview?.bookings?.pending || 0} />
        <Metric label="Active Properties" value={overview?.properties?.active || 0} />
        <Metric label="Failed Payments (sample)" value={failedPayments} highlight={failedPayments > 0} />
        <Metric label="Revenue" value={`${overview?.revenue?.currency || 'USD'} ${overview?.revenue?.total || 0}`} />
      </div>
    </div>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string | number; highlight?: boolean }) {
  return (
    <div className={`rounded-lg border p-5 ${highlight ? 'bg-red-900/20 border-red-500/50' : 'bg-gray-800 border-gray-700'}`}>
      <div className="text-sm text-gray-400">{label}</div>
      <div className="text-2xl text-white font-semibold mt-2">{value}</div>
    </div>
  );
}
