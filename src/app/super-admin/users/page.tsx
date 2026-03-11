'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/services/api';
import { Search, Eye, UserX, Check, X, RefreshCw, AlertTriangle, Users, Filter } from 'lucide-react';

type User = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  is_active?: boolean;
  is_verified: boolean;
  trust_score: number;
  loyalty_points?: number;
  lastLoginAt?: string;
  createdAt?: string;
  _count?: {
    Booking?: number;
    Review?: number;
    Room?: number;
  };
};

type PaginatedResponse = {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

function RoleBadge({ role }: { role: string }) {
  const r = String(role).toLowerCase();
  const styles: Record<string, string> = {
    host: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    client: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    super_admin: 'bg-bnb-accent/15 text-bnb-accent border-bnb-accent/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[r] || 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20'}`}>
      {r.replace('_', ' ')}
    </span>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'client' | 'host' | 'super_admin'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedResponse['pagination'] | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(currentPage), limit: '20' });
      if (roleFilter !== 'all') params.append('role', roleFilter.toUpperCase());
      if (searchTerm) params.append('search', searchTerm);

      const response = await api.get(`/auth/super-admin/users?${params.toString()}`);
      const payload: PaginatedResponse = response.data?.data || response.data;
      setUsers(payload?.users || []);
      setPagination(payload?.pagination || null);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, [currentPage, roleFilter, searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSuspendUser = async (userId: number) => {
    if (!confirm('Suspend this user account?')) return;
    try {
      setActionLoading(userId);
      await api.post(`/auth/super-admin/users/${userId}/suspend`, { reason: 'Suspended by super admin' });
      await fetchUsers();
    } catch {
      alert('Failed to suspend user.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString?: string) =>
    dateString ? new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Never';

  if (loading && users.length === 0) {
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
          <h1 className="text-2xl font-bold text-bnb-cream">User Management</h1>
          <p className="text-bnb-silver/60 mt-1 text-sm">View and control all platform users.</p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-bnb-silver/10 text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/20 transition-all text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 border border-bnb-silver/10">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-bnb-silver/40" />
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value as any); setCurrentPage(1); }}
              className="px-3 py-2.5 bg-bnb-silver/5 border border-bnb-silver/15 rounded-xl text-bnb-cream text-sm outline-none focus:border-bnb-accent transition-colors"
            >
              <option value="all">All Roles</option>
              <option value="client">Clients</option>
              <option value="host">Hosts</option>
              <option value="super_admin">Super Admins</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="glass-panel rounded-2xl border border-bnb-silver/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bnb-silver/10">
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">User</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Role</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Status</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden md:table-cell">Activity</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest hidden lg:table-cell">Joined</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-bold text-bnb-silver/50 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bnb-silver/5">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Users className="w-8 h-8 text-bnb-silver/20 mx-auto mb-2" />
                    <p className="text-bnb-silver/40 text-sm">No users found</p>
                  </td>
                </tr>
              ) : users.map((user) => (
                <tr key={user.id} className="hover:bg-bnb-silver/5 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent text-xs font-bold shrink-0">
                        {user.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-bnb-cream">{user.name}</div>
                        <div className="text-xs text-bnb-silver/50">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      {user.is_verified && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-400">
                          <Check className="w-3 h-3" /> Verified
                        </span>
                      )}
                      {user.is_active === false && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-400">
                          <X className="w-3 h-3" /> Suspended
                        </span>
                      )}
                      {user.is_active !== false && user.is_verified && (
                        <span className="text-[10px] text-green-400 font-semibold">Active</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <div className="text-xs text-bnb-silver/70">{user._count?.Booking || 0} bookings</div>
                    <div className="text-xs text-bnb-silver/40">{user._count?.Review || 0} reviews</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-bnb-silver/60 hidden lg:table-cell">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="p-1.5 rounded-lg text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleSuspendUser(user.id)}
                        disabled={actionLoading === user.id || user.is_active === false}
                        className="p-1.5 rounded-lg text-red-500/60 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30"
                        title="Suspend user"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="px-5 py-3.5 flex items-center justify-between border-t border-bnb-silver/10">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-4 py-1.5 text-sm rounded-xl border border-bnb-silver/15 text-bnb-silver hover:text-bnb-cream hover:border-bnb-silver/30 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-bnb-silver/60">
              Page <span className="text-bnb-cream font-semibold">{currentPage}</span> of {pagination.pages}
              <span className="text-bnb-silver/40 ml-2">({pagination.total} total)</span>
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
              disabled={currentPage === pagination.pages}
              className="px-4 py-1.5 text-sm rounded-xl border border-bnb-silver/15 text-bnb-silver hover:text-bnb-cream hover:border-bnb-silver/30 disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel rounded-2xl border border-bnb-silver/15 max-w-lg w-full p-6">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/15 flex items-center justify-center text-bnb-accent text-lg font-bold">
                  {selectedUser.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-bnb-cream">{selectedUser.name}</h2>
                  <RoleBadge role={selectedUser.role} />
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Email', value: selectedUser.email },
                { label: 'Phone', value: selectedUser.phone || 'N/A' },
                { label: 'Verified', value: selectedUser.is_verified ? 'Yes' : 'No' },
                { label: 'Trust Score', value: selectedUser.trust_score },
                { label: 'Bookings', value: selectedUser._count?.Booking || 0 },
                { label: 'Reviews', value: selectedUser._count?.Review || 0 },
                { label: 'Loyalty Points', value: selectedUser.loyalty_points || 0 },
                { label: 'Joined', value: formatDate(selectedUser.createdAt) },
                { label: 'Last Login', value: formatDate(selectedUser.lastLoginAt) },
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
