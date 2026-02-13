'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';

type Payment = {
  id: number;
  status: string;
  amount: number;
  currency?: string;
  provider?: string;
  mpesa_transaction_id?: string;
  Booking?: {
    id: number;
    users?: { name?: string; email?: string };
    Room?: { name?: string };
  };
};

export default function SuperAdminPaymentsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/auth/super-admin/payments?limit=50');
        const payload = response.data?.data || response.data;
        setItems(payload?.payments || []);
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Failed to load payments');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div className="text-gray-300">Loading payments...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Payments</h1>
        <p className="text-gray-400 mt-2">Track status, provider IDs, and booking links.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700 text-xs uppercase text-gray-300">
            <tr>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-left">Booking</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Provider Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {items.map((payment) => (
              <tr key={payment.id} className="text-sm text-gray-200">
                <td className="px-4 py-3">#{payment.id}</td>
                <td className="px-4 py-3 text-xs">#{payment.Booking?.id || '-'} {payment.Booking?.Room?.name ? `• ${payment.Booking.Room.name}` : ''}</td>
                <td className="px-4 py-3 text-xs">{payment.currency || 'USD'} {payment.amount}</td>
                <td className="px-4 py-3 text-xs">{payment.status}</td>
                <td className="px-4 py-3 text-xs text-gray-400">{payment.mpesa_transaction_id || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
