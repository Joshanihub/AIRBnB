'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Search, Check, X, AlertTriangle, UserCheck, UserX, Eye } from 'lucide-react';

type Host = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  business_name?: string;
  host_approved: boolean;
  host_approved_at?: string;
  is_superhost?: boolean;
  trust_score: number;
  is_verified: boolean;
  created_at?: string;
  createdAt?: string;
  _count?: {
    rooms?: number;
    Room?: number;
    bookings?: number;
    Booking?: number;
    reviews?: number;
    Review?: number;
  };
};

type PaginatedResponse = {
  hosts: Host[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export default function HostManagement() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedResponse['pagination'] | null>(null);
  const [selectedHost, setSelectedHost] = useState<Host | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchHosts();
  }, [currentPage, statusFilter, searchTerm]);

  const fetchHosts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(currentPage), limit: '20' });
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);

      const response = await api.get(`/auth/super-admin/hosts?${params.toString()}`);
      const payload: PaginatedResponse = response.data?.data || response.data;
      setHosts(payload?.hosts || []);
      setPagination(payload?.pagination || null);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load hosts');
    } finally {
      setLoading(false);
    }
  };

  const runHostAction = async (hostId: number, action: 'approve' | 'suspend', reason?: string) => {
    try {
      setActionLoading(hostId);
      const path = action === 'approve' ? 'approve' : 'suspend';
      await api.post(`/auth/super-admin/hosts/${hostId}/${path}`, reason ? { reason } : {});
      await fetchHosts();
    } catch {
      alert(`Failed to ${action} host. Please try again.`);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (value?: string) => (value ? new Date(value).toLocaleDateString() : 'N/A');
  const hostRooms = (host: Host) => host._count?.rooms || host._count?.Room || 0;
  const hostBookings = (host: Host) => host._count?.bookings || host._count?.Booking || 0;
  const hostReviews = (host: Host) => host._count?.reviews || host._count?.Review || 0;

  if (loading && hosts.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Host Management</h1>
        <p className="text-gray-400 mt-2">Approve, suspend, and monitor hosts.</p>
      </div>

      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or business"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
          >
            <option value="all">All Hosts</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Host</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Business</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Properties</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {hosts.map((host) => (
                <tr key={host.id} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-white">{host.name}</div>
                    <div className="text-sm text-gray-400">{host.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{host.business_name || 'N/A'}</td>
                  <td className="px-6 py-4">
                    {host.host_approved ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                        <Check className="h-3 w-3 mr-1" />Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-800">
                        <AlertTriangle className="h-3 w-3 mr-1" />Pending
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    <div>{hostRooms(host)} properties</div>
                    <div className="text-xs text-gray-500">{hostBookings(host)} bookings</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{formatDate(host.created_at || host.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {!host.host_approved && (
                        <>
                          <button
                            onClick={() => runHostAction(host.id, 'approve')}
                            disabled={actionLoading === host.id}
                            className="text-green-500 hover:text-green-400 disabled:opacity-50"
                            title="Approve"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => runHostAction(host.id, 'suspend', 'Rejected during review')}
                            disabled={actionLoading === host.id}
                            className="text-red-500 hover:text-red-400 disabled:opacity-50"
                            title="Reject"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {host.host_approved && (
                        <button
                          onClick={() => runHostAction(host.id, 'suspend', 'Suspended by super admin')}
                          disabled={actionLoading === host.id}
                          className="text-yellow-500 hover:text-yellow-400 disabled:opacity-50"
                          title="Suspend"
                        >
                          <AlertTriangle className="h-4 w-4" />
                        </button>
                      )}
                      <button onClick={() => setSelectedHost(host)} className="text-gray-400 hover:text-white" title="Details">
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.pages > 1 && (
          <div className="bg-gray-700 px-4 py-3 flex items-center justify-between border-t border-gray-600">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm rounded border border-gray-600 text-gray-300 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-300">Page {currentPage} of {pagination.pages}</span>
            <button
              onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
              disabled={currentPage === pagination.pages}
              className="px-3 py-1.5 text-sm rounded border border-gray-600 text-gray-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selectedHost && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-white">Host Details</h2>
              <button onClick={() => setSelectedHost(null)} className="text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-gray-400">Name</div><div className="text-white">{selectedHost.name}</div>
              <div className="text-gray-400">Email</div><div className="text-white">{selectedHost.email}</div>
              <div className="text-gray-400">Business</div><div className="text-white">{selectedHost.business_name || 'N/A'}</div>
              <div className="text-gray-400">Properties</div><div className="text-white">{hostRooms(selectedHost)}</div>
              <div className="text-gray-400">Bookings</div><div className="text-white">{hostBookings(selectedHost)}</div>
              <div className="text-gray-400">Reviews</div><div className="text-white">{hostReviews(selectedHost)}</div>
              <div className="text-gray-400">Joined</div><div className="text-white">{formatDate(selectedHost.created_at || selectedHost.createdAt)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
