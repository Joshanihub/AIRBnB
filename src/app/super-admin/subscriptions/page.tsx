'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/services/api';

type Plan = {
  id: number;
  name: string;
  price: number;
  currency: string;
  interval: string;
  description?: string;
  is_active: boolean;
};

export default function SuperAdminSubscriptionsPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/subscriptions/plans');
        setPlans(Array.isArray(response.data) ? response.data : []);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div className="text-gray-300">Loading subscription plans...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Subscriptions</h1>
          <p className="text-gray-400 mt-2">Current platform plans and billing tiers.</p>
        </div>
        <Link href="/admin/settings/subscription" className="px-4 py-2 rounded bg-blue-500 text-white text-sm">Open Billing Settings</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-gray-800 border border-gray-700 rounded-lg p-5">
            <h3 className="text-white font-semibold text-lg">{plan.name}</h3>
            <p className="text-gray-400 text-sm mt-1">{plan.description || 'No description'}</p>
            <p className="text-blue-300 text-xl mt-4">{plan.currency} {plan.price} <span className="text-xs text-gray-400">/{plan.interval}</span></p>
            <span className={`inline-flex mt-3 px-2 py-1 text-xs rounded-full ${plan.is_active ? 'bg-green-500/20 text-green-300' : 'bg-gray-600 text-gray-300'}`}>
              {plan.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
