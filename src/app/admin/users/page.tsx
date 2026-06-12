'use client';

import { useEffect, useState } from 'react';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import UserManagementTable from '@/components/admin/UserManagementTable';
import { Search, X, Loader2 } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'CLIENT', label: 'Client' },
  { value: 'HOST', label: 'Host' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'GATEKEEPER', label: 'Gatekeeper' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function AdminUsersPage() {
  const { user } = useUnifiedAuth();
  const {
    users,
    total,
    loading,
    error,
    currentPage,
    pageSize,
    filters,
    updateFilters,
    resetUserPassword,
    setTemporaryPassword,
    updateUserRole,
    deactivateUser,
    reactivateUser,
    fetchUsers,
  } = useAdminUsers();

  const [searchInput, setSearchInput] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Check authorization
  useEffect(() => {
    if (user && !['ADMIN', 'GATEKEEPER', 'SUPER_ADMIN'].includes(user.role)) {
      // Redirect to home or show error
      window.location.href = '/';
    }
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({
      search: searchInput || undefined,
      role: selectedRole || undefined,
      status: (selectedStatus as 'active' | 'inactive') || undefined,
    });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSelectedRole('');
    setSelectedStatus('');
    updateFilters({});
  };

  const totalPages = Math.ceil(total / pageSize);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-gray-400" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="mt-2 text-gray-600">
            View and manage all platform users. Total users: <span className="font-semibold">{total}</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search by email, name, or phone
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search users..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Role Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {loading ? <Loader2 className="inline animate-spin mr-2" size={16} /> : null}
                Search
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium flex items-center gap-2"
              >
                <X size={16} />
                Clear Filters
              </button>
            </div>

            {/* Active Filters Display */}
            {(searchInput || selectedRole || selectedStatus) && (
              <div className="pt-4 border-t flex flex-wrap gap-2">
                {searchInput && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2">
                    Search: {searchInput}
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      className="hover:text-blue-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                )}
                {selectedRole && (
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center gap-2">
                    Role: {selectedRole}
                    <button
                      type="button"
                      onClick={() => setSelectedRole('')}
                      className="hover:text-green-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                )}
                {selectedStatus && (
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center gap-2">
                    Status: {selectedStatus}
                    <button
                      type="button"
                      onClick={() => setSelectedStatus('')}
                      className="hover:text-purple-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                )}
              </div>
            )}
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* User Table */}
        <UserManagementTable
          users={users}
          loading={loading}
          onUpdateRole={updateUserRole}
          onResetPassword={resetUserPassword}
          onSetTemporaryPassword={setTemporaryPassword}
          onDeactivate={deactivateUser}
          onReactivate={reactivateUser}
        />

        {/* Pagination */}
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {users.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
            {Math.min(currentPage * pageSize, total)} of {total} users
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => fetchUsers(currentPage - 1, pageSize, filters)}
              disabled={currentPage === 1 || loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Previous
            </button>
            <div className="flex items-center gap-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                if (page > totalPages) return null;
                return (
                  <button
                    key={page}
                    onClick={() => fetchUsers(page, pageSize, filters)}
                    className={`px-3 py-2 rounded-lg font-medium ${
                      page === currentPage
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => fetchUsers(currentPage + 1, pageSize, filters)}
              disabled={currentPage === totalPages || loading || users.length === 0}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              Next
            </button>
          </div>
        </div>

        {/* Empty State */}
        {!loading && users.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No users found</p>
            <button
              onClick={handleClearFilters}
              className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear filters to view all users
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
