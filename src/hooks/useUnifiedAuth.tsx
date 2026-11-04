'use client';

import { useState, useEffect, useContext, createContext, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import apiClient, { User as ApiUser } from '@/lib/api-client';

export type UnifiedUser = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'host' | 'admin' | 'super_admin' | 'gatekeeper' | 'staff' | 'support';
  avatar?: string;
  profile_picture_url?: string;
  is_verified?: boolean;
  business_name?: string;
  business_phone?: string;
  bank_account_number?: string;
  payout_preference?: string;
  isOnline?: boolean;
  lastSeen?: Date;
  preferred_language?: string;
  preferred_currency?: string;
};

export type Permission =
  | 'view_admin_dashboard'
  | 'view_host_properties'
  | 'create_property'
  | 'manage_properties'
  | 'view_analytics'
  | 'manage_users'
  | 'super_admin_access';

interface AuthContextType {
  user: UnifiedUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UnifiedUser | null>;
  hasPermission: (permission: Permission) => boolean;
  switchToRole: (role: 'admin' | 'host') => void;
}

const defaultAuthContext: AuthContextType = {
  user: null,
  token: null,
  isLoading: true,
  login: async () => {
    throw new Error('AuthProvider is not mounted');
  },
  logout: async () => { },
  refreshUser: async () => null,
  hasPermission: () => false,
  switchToRole: () => { },
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  client: ['view_analytics'],
  host: ['view_host_properties', 'create_property', 'manage_properties', 'view_analytics'],
  admin: ['view_admin_dashboard', 'view_host_properties', 'create_property', 'manage_properties', 'view_analytics', 'manage_users'],
  super_admin: ['view_admin_dashboard', 'view_host_properties', 'create_property', 'manage_properties', 'view_analytics', 'manage_users', 'super_admin_access'],
  gatekeeper: ['view_admin_dashboard', 'manage_users'],
  staff: ['view_admin_dashboard', 'view_analytics'],
  support: ['view_analytics', 'manage_users'],
};

const normalizeUser = (raw: ApiUser | any): UnifiedUser => ({
  id: Number(raw.id),
  name: raw.name || raw.email || 'Guest',
  email: raw.email || '',
  phone: raw.phone || undefined,
  role: String(raw.role || 'CLIENT').toLowerCase() as UnifiedUser['role'],
  avatar: raw.profile_picture_url || raw.avatar,
  profile_picture_url: raw.profile_picture_url,
  is_verified: raw.is_verified,
  business_name: raw.business_name || undefined,
  business_phone: raw.business_phone || undefined,
  bank_account_number: raw.bank_account_number || undefined,
  payout_preference: raw.payout_preference || undefined,
  preferred_language: raw.preferred_language,
  preferred_currency: raw.preferred_currency,
});

export function useUnifiedAuth() {
  const [state, setState] = useState<{
    user: UnifiedUser | null;
    token: string | null;
    isLoading: boolean;
  }>({
    user: null,
    token: null,
    isLoading: true,
  });

  const router = useRouter();

  // ---------------------------------------------------------------------------
  // refreshUser
  // Fetches the current user from the backend API and updates local state.
  // ---------------------------------------------------------------------------
  const refreshUser = useCallback(async (): Promise<UnifiedUser | null> => {
    try {
      const userData = await apiClient.getCurrentUser();
      const user = normalizeUser(userData);
      setState({ user, token: 'backend-jwt', isLoading: false });
      return user;
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
      apiClient.clearAllAuthStorage();
      setState({ user: null, token: null, isLoading: false });
      return null;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Bootstrap: run refreshUser on mount to check if user is already logged in.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let mounted = true;

    // Check if token exists in localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('bnb_token') : null;

    if (!token) {
      setState({ user: null, token: null, isLoading: false });
      return;
    }

    refreshUser().finally(() => {
      if (mounted) {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    });

    return () => {
      mounted = false;
    };
  }, [refreshUser]);

  // ---------------------------------------------------------------------------
  // login
  // Signs in via backend API. Throws on failure so the caller can show the error.
  // ---------------------------------------------------------------------------
  const login = async (email: string, password: string): Promise<void> => {
    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const response = await apiClient.login(email, password);
      const user = normalizeUser(response.user);
      setState({ user, token: response.accessToken || response.token, isLoading: false });
    } catch (error: any) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  };

  // ---------------------------------------------------------------------------
  // logout
  // Signs out and clears ALL local state including admin_token.
  // ---------------------------------------------------------------------------
  const logout = async (): Promise<void> => {
    try {
      await apiClient.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    apiClient.clearAllAuthStorage();
    setState({ user: null, token: null, isLoading: false });
    router.push('/login');
  };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  const hasPermission = (permission: Permission): boolean => {
    if (!state.user) return false;
    const userPermissions = ROLE_PERMISSIONS[state.user.role] || [];
    return userPermissions.includes(permission);
  };

  const switchToRole = (targetRole: 'admin' | 'host'): void => {
    if (!state.user) return;
    const canSwitch =
      (targetRole === 'admin' && hasPermission('view_admin_dashboard')) ||
      (targetRole === 'host' && hasPermission('view_host_properties'));
    if (canSwitch) {
      router.push(targetRole === 'admin' ? '/admin' : '/host/homes');
    }
  };

  return {
    ...state,
    login,
    logout,
    refreshUser,
    hasPermission,
    switchToRole,
  };
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useUnifiedAuth();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredPermissions?: Permission[],
) {
  return function AuthenticatedComponent(props: P) {
    const { user, hasPermission } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!user) {
        router.push('/login');
        return;
      }
      if (requiredPermissions) {
        const hasAll = requiredPermissions.every((p) => hasPermission(p));
        if (!hasAll) router.push('/unauthorized');
      }
    }, [user, router, hasPermission]);

    if (!user) return null;

    const hasAll = requiredPermissions
      ? requiredPermissions.every((p) => hasPermission(p))
      : true;

    return hasAll ? <Component {...props} /> : null;
  };
}

export function useAdminAuth() {
  const { user } = useAuth();
  return user && ['admin', 'super_admin', 'staff', 'gatekeeper'].includes(user.role);
}

export function useHostAuth() {
  const { user } = useAuth();
  return user && ['host', 'admin', 'super_admin'].includes(user.role);
}

export function useSuperAdminAuth() {
  const { user } = useAuth();
  return user && user.role === 'super_admin';
}
