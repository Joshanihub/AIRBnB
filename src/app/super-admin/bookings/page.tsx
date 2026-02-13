'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';

type Booking = {
  id: number;
  status: string;
  total_amount: number;
  currency?: string;
  users?: { name?: string; email?: string };
  Room?: { id: number; name?: string };
  check_in?: string;
  check_out?: string;
};

export default function SuperAdminBookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const response = await api.get('/auth/super-admin/bookings?limit=50');
      const payload = response.data?.data || response.data;
      setItems(payload?.bookings || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runAction = async (id: number, action: 'approve' | 'refund') => {
    try {
      await api.post(`/auth/super-admin/bookings/${id}/${action}`, action === 'refund' ? { reason: 'Admin initiated' } : {});
      await load();
    } catch {
      alert(`Failed to ${action} booking`);
    }
  };

  if (loading) return <div className="text-gray-300">Loading bookings...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Booking Oversight</h1>
        <p className="text-gray-400 mt-2">Approve or refund platform bookings.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700 text-xs uppercase text-gray-300">
            <tr>
              <th className="px-4 py-3 text-left">Booking</th>
              <th className="px-4 py-3 text-left">Guest</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {items.map((booking) => (
              <tr key={booking.id} className="text-sm text-gray-200">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">#{booking.id}</div>
                  <div className="text-xs text-gray-400">{booking.Room?.name || 'No listing'}</div>
                </td>
                <td className="px-4 py-3 text-xs">{booking.users?.name || booking.users?.email || 'Unknown'}</td>
                <td className="px-4 py-3 text-xs">{booking.currency || 'USD'} {booking.total_amount}</td>
                <td className="px-4 py-3 text-xs">{booking.status}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => runAction(booking.id, 'approve')} className="px-2 py-1 text-xs bg-blue-500 rounded">Approve</button>
                    <button onClick={() => runAction(booking.id, 'refund')} className="px-2 py-1 text-xs bg-red-500 rounded">Refund</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
