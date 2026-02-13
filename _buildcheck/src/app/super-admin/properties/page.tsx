'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';

type Property = {
  id: number;
  name: string;
  address?: string;
  is_published: boolean;
  is_active: boolean;
  is_spotlight?: boolean;
  users?: { name?: string; email?: string };
};

export default function SuperAdminPropertiesPage() {
  const [items, setItems] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const response = await api.get('/auth/super-admin/properties?limit=50');
      const payload = response.data?.data || response.data;
      setItems(payload?.properties || []);
      setError('');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runAction = async (id: number, action: 'approve' | 'suspend' | 'feature') => {
    try {
      await api.post(`/auth/super-admin/properties/${id}/${action}`);
      await load();
    } catch {
      alert(`Failed to ${action} property`);
    }
  };

  if (loading) return <div className="text-gray-300">Loading properties...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Property Management</h1>
        <p className="text-gray-400 mt-2">Approve, suspend, and feature listings.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700 text-xs uppercase text-gray-300">
            <tr>
              <th className="px-4 py-3 text-left">Property</th>
              <th className="px-4 py-3 text-left">Host</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {items.map((property) => (
              <tr key={property.id} className="text-sm text-gray-200">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{property.name}</div>
                  <div className="text-gray-400 text-xs">{property.address || 'No address'}</div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-300">{property.users?.name || property.users?.email || 'Unknown'}</td>
                <td className="px-4 py-3 text-xs">
                  <span className={`px-2 py-1 rounded-full ${property.is_published ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                    {property.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => runAction(property.id, 'approve')} className="px-2 py-1 text-xs bg-blue-500 rounded">Approve</button>
                    <button onClick={() => runAction(property.id, 'feature')} className="px-2 py-1 text-xs bg-purple-500 rounded">Feature</button>
                    <button onClick={() => runAction(property.id, 'suspend')} className="px-2 py-1 text-xs bg-red-500 rounded">Suspend</button>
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
