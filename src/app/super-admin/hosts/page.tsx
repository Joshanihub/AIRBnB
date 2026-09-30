'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import { Search, Check, X, AlertTriangle, UserCheck, UserX, Eye, RefreshCw, Filter, Home } from 'lucide-react';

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
    rooms?: number; Room?: number;
    bookings?: number; Booking?: number;
    reviews?: number; Review?: number;
  };
};

type PaginatedResponse = {
  hosts: Host[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

export default function HostManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedHost, setSelectedHost] = useState<Host | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const fetchHosts = async () => {
    const params = new URLSearchParams({ page: String(currentPage), limit: '20' });
    if (statusFilter !== 'all') params.append('status', statusFilter);
    if (searchTerm) params.append('search', searchTerm);
    const response = await api.get(`/super-admin/hosts?${params.toString()}`);
    return response.data?.data || response.data;
  };

  const { data: payload, isLoading: loading, error: queryError, refetch } = useQuery<PaginatedResponse>({
    queryKey: ['super-admin-hosts', currentPage, statusFilter, searchTerm],
    queryFn: fetchHosts,
  });

  const hosts = payload?.hosts || [];
  const pagination = payload?.pagination || null;
  const error = queryError ? (queryError as any)?.response?.data?.error || 'Failed to load hosts' : null;

  const actionMutation = useMutation({
    mutationFn: async ({ hostId, action, reason }: { hostId: number, action: 'approve' | 'suspend', reason?: string }) => {
      const path = action === 'approve' ? 'approve' : 'suspend';
      await api.post(`/super-admin/hosts/${hostId}/${path}`, reason ? { reason } : {});
    },
    onMutate: (variables) => setActionLoading(variables.hostId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['super-admin-hosts'] }),
    onError: () => alert('Failed to perform action. Please try again.'),
    onSettled: () => setActionLoading(null)
  });

  const runHostAction = async (hostId: number, action: 'approve' | 'suspend', reason?: string) => {
    actionMutation.mutate({ hostId, action, reason });
  };

  const formatDate = (v?: string) => v ? new Date(v).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';
  const hostRooms = (h: Host) => h._count?.rooms || h._count?.Room || 0;
  const hostBookings = (h: Host) => h._count?.bookings || h._count?.Booking || 0;
  const hostReviews = (h: Host) => h._count?.reviews || h._count?.Review || 0;

  if (loading && hosts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
        <div className="glass-panel rounded-2xl h-96 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-bnb-cream">Host Management</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">Approve, suspend, and monitor all platform hosts.</p>
        </div>
        <button onClick={() => refetch()} disabled={loading || actionMutation.isPending}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium">
          <RefreshCw className={`w-4 h-4 ${(loading || actionMutation.isPending) ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input
              type="text"
              placeholder="Search by name, email, or business..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as any); setCurrentPage(1); }}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors">
              <option value="all">All Hosts</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending Approval</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-error/10 border border-error/20 text-error">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="glass-panel rounded-2xl border border-bnb-silver/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bnb-silver/10">
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Host</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Business</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Status</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Properties</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden lg:table-cell">Joined</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {hosts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Home className="w-8 h-8 text-white/45 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No hosts found</p>
                  </td>
                </tr>
              ) : hosts.map((host) => (
                <tr key={host.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-bnb-accent/15 flex items-center justify-center text-bnb-accent text-xs font-bold shrink-0">
                        {host.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-bnb-cream">{host.name}</div>
                        <div className="text-xs text-bnb-silver/50">{host.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-bnb-silver/70 hidden md:table-cell">
                    {host.business_name || <span className="text-white/55">N/A</span>}
                  </td>
                  <td className="px-5 py-4">
                    {host.host_approved ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-success/15 text-success border border-success/20">
                        <Check className="w-3 h-3" /> Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-bnb-accent/15 text-bnb-accent border border-bnb-accent/20">
                        <AlertTriangle className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <div className="text-xs text-bnb-silver/70">{hostRooms(host)} properties</div>
                    <div className="text-xs text-bnb-silver/40">{hostBookings(host)} bookings</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-bnb-silver/60 hidden lg:table-cell">
                    {formatDate(host.created_at || host.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      {!host.host_approved && (
                        <>
                          <button onClick={() => runHostAction(host.id, 'approve')}
                            disabled={actionLoading === host.id}
                            className="p-1.5 rounded-lg text-success/70 hover:text-success hover:bg-success/10 transition-colors disabled:opacity-30"
                            title="Approve">
                            <UserCheck className="w-4 h-4" />
                          </button>
                          <button onClick={() => runHostAction(host.id, 'suspend', 'Rejected during review')}
                            disabled={actionLoading === host.id}
                            className="p-1.5 rounded-lg text-error/70 hover:text-error hover:bg-error/10 transition-colors disabled:opacity-30"
                            title="Reject">
                            <UserX className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {host.host_approved && (
                        <button onClick={() => runHostAction(host.id, 'suspend', 'Suspended by super admin')}
                          disabled={actionLoading === host.id}
                          className="p-1.5 rounded-lg text-bnb-accent/70 hover:text-bnb-accent hover:bg-bnb-accent/10 transition-colors disabled:opacity-30"
                          title="Suspend">
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => setSelectedHost(host)}
                        className="p-1.5 rounded-lg text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors"
                        title="View details">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination && pagination.pages > 1 && (
          <div className="px-5 py-3.5 flex items-center justify-between border-t border-bnb-silver/10">
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
              className="px-4 py-1.5 text-sm rounded-xl border border-bnb-silver/15 text-bnb-silver hover:text-bnb-cream disabled:opacity-40 transition-colors">
              Previous
            </button>
            <span className="text-sm text-bnb-silver/60">
              Page <span className="text-bnb-cream font-semibold">{currentPage}</span> of {pagination.pages}
            </span>
            <button onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))} disabled={currentPage === pagination.pages}
              className="px-4 py-1.5 text-sm rounded-xl border border-bnb-silver/15 text-bnb-silver hover:text-bnb-cream disabled:opacity-40 transition-colors">
              Next
            </button>
          </div>
        )}
      </div>

      {selectedHost && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel rounded-2xl border border-bnb-silver/15 max-w-lg w-full p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/15 flex items-center justify-center text-bnb-accent text-lg font-bold">
                  {selectedHost.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-bnb-cream">{selectedHost.name}</h2>
                  <span className="text-xs text-bnb-accent font-semibold">Host</span>
                </div>
              </div>
              <button onClick={() => setSelectedHost(null)}
                className="p-2 rounded-xl text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Email', value: selectedHost.email },
                { label: 'Business', value: selectedHost.business_name || 'N/A' },
                { label: 'Properties', value: hostRooms(selectedHost) },
                { label: 'Bookings', value: hostBookings(selectedHost) },
                { label: 'Reviews', value: hostReviews(selectedHost) },
                { label: 'Trust Score', value: selectedHost.trust_score },
                { label: 'Approved', value: selectedHost.host_approved ? 'Yes' : 'No' },
                { label: 'Joined', value: formatDate(selectedHost.created_at || selectedHost.createdAt) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-bnb-silver/5 rounded-xl p-3">
                  <div className="text-[10px] text-bnb-silver/50 uppercase tracking-widest mb-1">{label}</div>
                  <div className="text-sm font-semibold text-bnb-cream">{String(value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
