'use client';

import { useState, useCallback, useEffect } from 'react';
import api from '@/services/api';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'CLIENT' | 'HOST' | 'ADMIN' | 'STAFF' | 'GATEKEEPER' | 'SUPER_ADMIN';
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

interface ListUsersResponse {
  users: AdminUser[];
  total: number;
}

interface UseAdminUsersState {
  users: AdminUser[];
  total: number;
  loading: boolean;
  error: string | null;
  currentPage: number;
  pageSize: number;
  filters: {
    role?: string;
    status?: 'active' | 'inactive';
    search?: string;
  };
}

export function useAdminUsers() {
  const [state, setState] = useState<UseAdminUsersState>({
    users: [],
    total: 0,
    loading: false,
    error: null,
    currentPage: 1,
    pageSize: 20,
    filters: {},
  });

  const fetchUsers = useCallback(async (page = 1, pageSize = 20, filters = {}) => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const offset = (page - 1) * pageSize;
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
        ...(filters as any),
      });

      const response = await fetch(`/api/v1/users/admin/users?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch users');
      }

      const data: ListUsersResponse = await response.json();

      setState((prev) => ({
        ...prev,
        users: data.users,
        total: data.total,
        currentPage: page,
        pageSize,
        loading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
    }
  }, []);

  const updateFilters = useCallback((newFilters: typeof state.filters) => {
    setState((prev) => ({
      ...prev,
      filters: newFilters,
      currentPage: 1, // Reset to first page when filters change
    }));
  }, []);

  const resetUserPassword = useCallback(async (userId: number) => {
    try {
      const response = await fetch(`/api/v1/users/admin/users/${userId}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reset password');
      }

      return await response.json();
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to reset password');
    }
  }, []);

  const setTemporaryPassword = useCallback(async (userId: number) => {
    try {
      const response = await fetch(`/api/v1/users/admin/users/${userId}/set-temporary-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to set temporary password');
      }

      return await response.json();
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to set temporary password');
    }
  }, []);

  const updateUserRole = useCallback(
    async (userId: number, newRole: string) => {
      try {
        const response = await fetch(`/api/v1/users/admin/users/${userId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ role: newRole }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update role');
        }

        const updatedUser = await response.json();

        // Update local state
        setState((prev) => ({
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? updatedUser : u)),
        }));

        return updatedUser;
      } catch (error) {
        throw error instanceof Error ? error : new Error('Failed to update role');
      }
    },
    []
  );

  const deactivateUser = useCallback(async (userId: number) => {
    try {
      const response = await fetch(`/api/v1/users/admin/users/${userId}/deactivate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to deactivate user');
      }

      // Update local state
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, is_active: false } : u
        ),
      }));

      return await response.json();
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to deactivate user');
    }
  }, []);

  const reactivateUser = useCallback(async (userId: number) => {
    try {
      const response = await fetch(`/api/v1/users/admin/users/${userId}/reactivate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to reactivate user');
      }

      const updatedUser = await response.json();

      // Update local state
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? updatedUser : u)),
      }));

      return updatedUser;
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to reactivate user');
    }
  }, []);

  // Auto-load users when filters change
  useEffect(() => {
    fetchUsers(state.currentPage, state.pageSize, state.filters);
  }, [state.filters, state.currentPage, state.pageSize]);

  return {
    ...state,
    fetchUsers,
    updateFilters,
    resetUserPassword,
    setTemporaryPassword,
    updateUserRole,
    deactivateUser,
    reactivateUser,
  };
}
