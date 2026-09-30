'use client';

import { useState, useEffect, useContext, createContext, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';
import {
  clearLegacyAuthStorage,
  clearAllAuthStorage,
  persistUserCompatibilityState,
} from '@/lib/supabase-session';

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
  login: (email: string, password: string, compatibilityUser?: UnifiedUser) => Promise<void> | void;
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
  logout: async () => {},
  refreshUser: async () => null,
  hasPermission: () => false,
  switchToRole: () => {},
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

const normalizeUser = (raw: any): UnifiedUser => ({
  id: Number(raw.id),
  name: raw.name || raw.email || 'Guest',
  email: raw.email || '',
  phone: raw.phone || undefined,
  role: String(raw.role || 'client').toLowerCase() as UnifiedUser['role'],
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
  // syncSupabaseProfile
  // Fetches the matching row from public.users using supabase_auth_id,
  // normalizes it and stores it in React state + localStorage.
  // ---------------------------------------------------------------------------
  const syncSupabaseProfile = useCallback(
    async (accessToken: string): Promise<UnifiedUser | null> => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !authUser) {
        throw new Error(authError?.message || 'Supabase session is not available');
      }

      const { data: existingProfile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('supabase_auth_id', authUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      let profile = existingProfile;

      // Auto-create profile row for brand-new sign-ups (CLIENT / HOST only).
      // Admin/privileged roles are always seeded via back-office scripts.
      if (!profile) {
        const metadata = authUser.user_metadata || {};
        const requestedRole = String(metadata.requested_role || 'CLIENT').toUpperCase();
        const safeRole = ['CLIENT', 'HOST'].includes(requestedRole) ? requestedRole : 'CLIENT';

        const { data: createdProfile, error: createError } = await supabase
          .from('users')
          .insert({
            supabase_auth_id: authUser.id,
            email: authUser.email || null,
            phone: authUser.phone || metadata.phone || null,
            name: metadata.name || metadata.full_name || authUser.email || authUser.phone || 'Guest',
            role: safeRole,
            auth_provider:
              metadata.provider === 'google'
                ? 'GOOGLE'
                : authUser.phone && !authUser.email
                ? 'PHONE'
                : 'EMAIL',
            profile_picture_url: metadata.avatar_url || metadata.picture || null,
            is_verified: Boolean(authUser.email_confirmed_at || authUser.phone_confirmed_at),
            updated_at: new Date().toISOString(),
          })
          .select('*')
          .single();

        if (createError) throw createError;
        profile = createdProfile;
      }

      const user = normalizeUser(profile);
      persistUserCompatibilityState(accessToken, user);
      setState({ user, token: accessToken, isLoading: false });
      return user;
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // refreshUser
  // Re-reads the Supabase session and re-syncs the profile.
  // ---------------------------------------------------------------------------
  const refreshUser = useCallback(async (): Promise<UnifiedUser | null> => {
    if (!isSupabaseConfigured()) {
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      setState({ user: null, token: null, isLoading: false });
      return null;
    }

    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session?.access_token) {
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      setState({ user: null, token: null, isLoading: false });
      return null;
    }

    try {
      return await syncSupabaseProfile(data.session.access_token);
    } catch (err) {
      console.error('Supabase profile sync failed:', err);
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      setState({ user: null, token: null, isLoading: false });
      return null;
    }
  }, [syncSupabaseProfile]);

  // ---------------------------------------------------------------------------
  // Bootstrap: run refreshUser on mount and subscribe to auth state changes.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState({ user: null, token: null, isLoading: false });
      return;
    }

    const supabase = createSupabaseBrowserClient();
    let mounted = true;

    refreshUser().finally(() => {
      if (mounted) {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.access_token) {
        syncSupabaseProfile(session.access_token).catch((err) => {
          console.error('Auth state sync failed:', err);
          clearLegacyAuthStorage();
          localStorage.removeItem('bnb_user');
          setState({ user: null, token: null, isLoading: false });
        });
      } else {
        clearLegacyAuthStorage();
        localStorage.removeItem('bnb_user');
        setState({ user: null, token: null, isLoading: false });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshUser, syncSupabaseProfile]);

  // ---------------------------------------------------------------------------
  // login
  // Signs in via Supabase. Throws on failure so the caller can show the error.
  // ---------------------------------------------------------------------------
  const login = async (
    email: string,
    password: string,
    compatibilityUser?: UnifiedUser,
  ): Promise<void> => {
    if (compatibilityUser) {
      const user = normalizeUser(compatibilityUser);
      persistUserCompatibilityState(email, user);
      setState({ user, token: email, isLoading: false });
      return;
    }

    if (!isSupabaseConfigured()) {
      throw new Error(
        'Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
      );
    }

    setState((prev) => ({ ...prev, isLoading: true }));
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.session?.access_token) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw new Error(error?.message || 'Login failed');
    }

    await syncSupabaseProfile(data.session.access_token);
  };

  // ---------------------------------------------------------------------------
  // logout
  // Signs out of Supabase and clears ALL local state including admin_token.
  // ---------------------------------------------------------------------------
  const logout = async (): Promise<void> => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }

    clearAllAuthStorage(); // removes admin_token, admin_user, bnb_token, bnb_user, etc.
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
