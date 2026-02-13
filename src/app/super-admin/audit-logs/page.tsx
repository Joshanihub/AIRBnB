'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';

type AuditLog = {
  id: number;
  action: string;
  entity: string;
  created_at: string;
  users?: { name?: string; email?: string; role?: string };
};

export default function SuperAdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/auth/super-admin/audit-logs?limit=100');
        const payload = response.data?.data || response.data;
        setLogs(payload?.logs || []);
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div className="text-gray-300">Loading audit logs...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Audit Logs</h1>
        <p className="text-gray-400 mt-2">Trace all privileged platform actions.</p>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-3 rounded">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700 text-xs uppercase text-gray-300">
            <tr>
              <th className="px-4 py-3 text-left">Time</th>
              <th className="px-4 py-3 text-left">Actor</th>
              <th className="px-4 py-3 text-left">Action</th>
              <th className="px-4 py-3 text-left">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {logs.map((log) => (
              <tr key={log.id} className="text-sm text-gray-200">
                <td className="px-4 py-3 text-xs">{new Date(log.created_at).toLocaleString()}</td>
                <td className="px-4 py-3 text-xs">{log.users?.email || log.users?.name || 'System'}</td>
                <td className="px-4 py-3 text-xs">{log.action}</td>
                <td className="px-4 py-3 text-xs">{log.entity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
