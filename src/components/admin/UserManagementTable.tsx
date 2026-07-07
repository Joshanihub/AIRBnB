'use client';

import React, { useState } from 'react';
import { AdminUser } from '@/hooks/useAdminUsers';
import { ChevronDown, Loader2, AlertCircle } from 'lucide-react';
import ResetPasswordModal from './ResetPasswordModal';

interface UserManagementTableProps {
  users: AdminUser[];
  loading: boolean;
  onUpdateRole: (userId: number, newRole: string) => Promise<void>;
  onResetPassword: (userId: number) => Promise<any>;
  onSetTemporaryPassword: (userId: number) => Promise<any>;
  onDeactivate: (userId: number) => Promise<void>;
  onReactivate: (userId: number) => Promise<void>;
}

const ROLES = ['CLIENT', 'HOST', 'ADMIN', 'STAFF', 'GATEKEEPER', 'SUPER_ADMIN'] as const;

export default function UserManagementTable({
  users,
  loading,
  onUpdateRole,
  onResetPassword,
  onSetTemporaryPassword,
  onDeactivate,
  onReactivate,
}: UserManagementTableProps) {
  const [updatingIds, setUpdatingIds] = useState<Set<number>>(new Set());
  const [resetPasswordModal, setResetPasswordModal] = useState<{
    userId: number;
    userEmail: string;
  } | null>(null);
  const [actionError, setActionError] = useState<{ userId: number; message: string } | null>(null);
  const [tempPasswordData, setTempPasswordData] = useState<{ password: string; email: string } | null>(null);

  const handleRoleChange = async (userId: number, newRole: string) => {
    setUpdatingIds((prev) => new Set([...prev, userId]));
    setActionError(null);

    try {
      await onUpdateRole(userId, newRole);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update role';
      setActionError({ userId, message });
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleResetPassword = async (userId: number, userEmail: string) => {
    setUpdatingIds((prev) => new Set([...prev, userId]));
    setActionError(null);

    try {
      const result = await onResetPassword(userId);
      setResetPasswordModal(null);
      // Show success notification
      alert(`Password reset email sent to ${userEmail}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send reset email';
      setActionError({ userId, message });
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleSetTemporaryPassword = async (userId: number, user: AdminUser) => {
    setUpdatingIds((prev) => new Set([...prev, userId]));
    setActionError(null);

    try {
      const result = await onSetTemporaryPassword(userId);
      setTempPasswordData({
        password: result.temporary_password,
        email: user.email,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to set temporary password';
      setActionError({ userId, message });
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleDeactivate = async (userId: number) => {
    if (!window.confirm('Are you sure you want to deactivate this user?')) return;

    setUpdatingIds((prev) => new Set([...prev, userId]));
    setActionError(null);

    try {
      await onDeactivate(userId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to deactivate user';
      setActionError({ userId, message });
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const handleReactivate = async (userId: number) => {
    setUpdatingIds((prev) => new Set([...prev, userId]));
    setActionError(null);

    try {
      await onReactivate(userId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reactivate user';
      setActionError({ userId, message });
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date?: string) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-gray-500" size={32} />
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Created</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Last Login</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{user.email}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{user.name}</td>
                <td className="px-6 py-4">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    disabled={updatingIds.has(user.id)}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-900 disabled:opacity-50 cursor-pointer"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      user.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatDate(user.created_at)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatTime(user.last_login)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => setResetPasswordModal({ userId: user.id, userEmail: user.email })}
                      disabled={updatingIds.has(user.id)}
                      className="px-2 py-1 text-xs bg-info-dark text-white rounded hover:bg-info-dark disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {updatingIds.has(user.id) ? (
                        <Loader2 size={14} className="inline animate-spin" />
                      ) : (
                        'Reset Pass'
                      )}
                    </button>
                    <button
                      onClick={() => handleSetTemporaryPassword(user.id, user)}
                      disabled={updatingIds.has(user.id)}
                      className="px-2 py-1 text-xs bg-brand-dark text-white rounded hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {updatingIds.has(user.id) ? (
                        <Loader2 size={14} className="inline animate-spin" />
                      ) : (
                        'Temp Pass'
                      )}
                    </button>
                    {user.is_active ? (
                      <button
                        onClick={() => handleDeactivate(user.id)}
                        disabled={updatingIds.has(user.id)}
                        className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {updatingIds.has(user.id) ? (
                          <Loader2 size={14} className="inline animate-spin" />
                        ) : (
                          'Deactivate'
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReactivate(user.id)}
                        disabled={updatingIds.has(user.id)}
                        className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {updatingIds.has(user.id) ? (
                          <Loader2 size={14} className="inline animate-spin" />
                        ) : (
                          'Activate'
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Error message */}
      {actionError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-2">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <div className="text-sm text-red-700">{actionError.message}</div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetPasswordModal && (
        <ResetPasswordModal
          userId={resetPasswordModal.userId}
          userEmail={resetPasswordModal.userEmail}
          onClose={() => setResetPasswordModal(null)}
          onConfirm={() => handleResetPassword(resetPasswordModal.userId, resetPasswordModal.userEmail)}
        />
      )}

      {/* Temporary Password Modal */}
      {tempPasswordData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Temporary Password Generated</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User Email</label>
                <div className="p-3 bg-gray-50 rounded border border-gray-200 text-sm text-gray-900 font-mono">
                  {tempPasswordData.email}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Temporary Password</label>
                <div className="p-3 bg-yellow-50 rounded border border-yellow-200 text-sm text-gray-900 font-mono font-bold">
                  {tempPasswordData.password}
                </div>
              </div>
              <p className="text-xs text-gray-600 bg-yellow-50 p-3 rounded">
                ⚠️ Share this password securely with the user. They should change it after logging in.
              </p>
            </div>
            <button
              onClick={() => setTempPasswordData(null)}
              className="mt-4 w-full px-4 py-2 bg-info-dark text-white rounded-lg hover:bg-info-dark font-medium"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
