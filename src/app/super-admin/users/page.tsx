'use client';

import { useEffect, useState } from 'react';
import api from '@/services/api';
import { Search, Eye, UserX, Check, X } from 'lucide-react';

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

  useEffect(() => {
    fetchUsers();
  }, [currentPage, roleFilter, searchTerm]);

  const fetchUsers = async () => {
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
  };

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

  const formatDate = (dateString?: string) => (dateString ? new Date(dateString).toLocaleString() : 'Never');

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">User Management</h1>
        <p className="text-gray-400 mt-2">View and control all platform users.</p>
      </div>

      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
          >
            <option value="all">All roles</option>
            <option value="client">Client</option>
            <option value="host">Host</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
      </div>

      {error && <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">{error}</div>}

      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Role</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Activity</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-white">{user.name}</div>
                    <div className="text-sm text-gray-400">{user.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{String(user.role).toLowerCase()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {user.is_verified && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />Verified
                        </span>
                      )}
                      {user.is_active === false && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-red-100 text-red-700">Suspended</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">
                    <div>{user._count?.Booking || 0} bookings</div>
                    <div className="text-xs text-gray-500">{user._count?.Review || 0} reviews</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{formatDate(user.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button onClick={() => setSelectedUser(user)} className="text-gray-400 hover:text-white" title="Details">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleSuspendUser(user.id)}
                        disabled={actionLoading === user.id || user.is_active === false}
                        className="text-red-500 hover:text-red-400 disabled:opacity-40"
                        title="Suspend"
                      >
                        <UserX className="h-4 w-4" />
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

      {selectedUser && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-white">User Details</h2>
              <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-gray-400">Name</div><div className="text-white">{selectedUser.name}</div>
              <div className="text-gray-400">Email</div><div className="text-white">{selectedUser.email}</div>
              <div className="text-gray-400">Role</div><div className="text-white">{String(selectedUser.role).toLowerCase()}</div>
              <div className="text-gray-400">Verified</div><div className="text-white">{selectedUser.is_verified ? 'Yes' : 'No'}</div>
              <div className="text-gray-400">Trust Score</div><div className="text-white">{selectedUser.trust_score}</div>
              <div className="text-gray-400">Bookings</div><div className="text-white">{selectedUser._count?.Booking || 0}</div>
              <div className="text-gray-400">Reviews</div><div className="text-white">{selectedUser._count?.Review || 0}</div>
              <div className="text-gray-400">Last Login</div><div className="text-white">{formatDate(selectedUser.lastLoginAt)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
