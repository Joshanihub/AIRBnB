'use client';

import { useState, useEffect, useContext, createContext, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';
import { clearLegacyAuthStorage, persistUserCompatibilityState } from '@/lib/supabase-session';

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

export type Permission =
  | 'view_admin_dashboard'
  | 'view_host_properties'
  | 'create_property'
  | 'manage_properties'
  | 'view_analytics'
  | 'manage_users'
  | 'super_admin_access';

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

  const syncSupabaseProfile = useCallback(async (accessToken: string): Promise<UnifiedUser | null> => {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user: authUser },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !authUser) {
      throw new Error(authError?.message || 'Supabase session is not available');
    }

    console.log('[AUTH DEBUG] Step 1: Auth user retrieved', {
      email: authUser.email,
      id: authUser.id,
      metadata: authUser.user_metadata,
    });

    const { data: existingProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('supabase_auth_id', authUser.id)
      .maybeSingle();

    if (profileError) throw profileError;

    console.log('[AUTH DEBUG] Step 2: Fetched profile from database', {
      profileExists: !!existingProfile,
      profileRole: existingProfile?.role,
      fullProfile: existingProfile,
    });

    let profile = existingProfile;

    if (!profile) {
      const metadata = authUser.user_metadata || {};
      const requestedRole = String(metadata.requested_role || 'CLIENT').toUpperCase();

      console.log('[AUTH DEBUG] Step 3: Creating new profile with role', {
        requestedRole,
        metadata,
      });

      const { data: createdProfile, error: createError } = await supabase
        .from('users')
        .insert({
          supabase_auth_id: authUser.id,
          email: authUser.email || null,
          phone: authUser.phone || metadata.phone || null,
          name: metadata.name || metadata.full_name || authUser.email || authUser.phone || 'Guest',
          role: ['CLIENT', 'HOST', 'ADMIN', 'STAFF', 'GATEKEEPER', 'SUPER_ADMIN'].includes(requestedRole) ? requestedRole : 'CLIENT',
          auth_provider: metadata.provider === 'google' ? 'GOOGLE' : authUser.phone && !authUser.email ? 'PHONE' : 'EMAIL',
          profile_picture_url: metadata.avatar_url || metadata.picture || null,
          is_verified: Boolean(authUser.email_confirmed_at || authUser.phone_confirmed_at),
          updated_at: new Date().toISOString(),
        })
        .select('*')
        .single();

      if (createError) throw createError;
      profile = createdProfile;

      console.log('[AUTH DEBUG] Step 3b: Profile created', {
        role: profile?.role,
        email: profile?.email,
      });
    }

    const user = normalizeUser(profile);
    console.log('[AUTH DEBUG] Step 4: User normalized', {
      originalRole: profile?.role,
      normalizedRole: user.role,
      normalizedUser: user,
    });

    persistUserCompatibilityState(accessToken, user);
    console.log('[AUTH DEBUG] Step 5: User stored to localStorage', {
      storedRole: user.role,
      stored: localStorage.getItem('bnb_user'),
    });

    setState({ user, token: accessToken, isLoading: false });
    return user;
  }, []);

  const refreshUser = useCallback(async () => {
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
    } catch (error) {
      console.error('Supabase profile sync failed:', error);
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      setState({ user: null, token: null, isLoading: false });
      return null;
    }
  }, [syncSupabaseProfile]);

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
        syncSupabaseProfile(session.access_token).catch((error) => {
          console.error('Auth state sync failed:', error);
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

  const login = async (email: string, password: string, compatibilityUser?: UnifiedUser) => {
    if (compatibilityUser) {
      const user = normalizeUser(compatibilityUser);
      persistUserCompatibilityState(email, user);
      setState({ user, token: email, isLoading: false });
      return;
    }

    if (!isSupabaseConfigured()) {
      throw new Error('Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.');
    }

    setState((prev) => ({ ...prev, isLoading: true }));
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session?.access_token) {
      setState((prev) => ({ ...prev, isLoading: false }));
      throw new Error(error?.message || 'Login failed');
    }

    await syncSupabaseProfile(data.session.access_token);
  };

  const logout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }

    clearLegacyAuthStorage();
    localStorage.removeItem('bnb_user');
    setState({ user: null, token: null, isLoading: false });
    router.push('/login');
  };

  const hasPermission = (permission: Permission): boolean => {
    if (!state.user) return false;
    const userPermissions = ROLE_PERMISSIONS[state.user.role] || [];
    return userPermissions.includes(permission);
  };

  const switchToRole = (targetRole: 'admin' | 'host') => {
    if (!state.user) return;

    const canSwitch =
      (targetRole === 'admin' && hasPermission('view_admin_dashboard')) ||
      (targetRole === 'host' && hasPermission('view_host_properties'));

    if (canSwitch) {
      router.push(targetRole === 'admin' ? '/admin/assets' : '/host/homes');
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
        const hasAllPermissions = requiredPermissions.every((permission) => hasPermission(permission));
        if (!hasAllPermissions) {
          router.push('/unauthorized');
        }
      }
    }, [user, router, hasPermission]);

    if (!user) return null;

    const hasAllPermissions = requiredPermissions
      ? requiredPermissions.every((permission) => hasPermission(permission))
      : true;

    return hasAllPermissions ? <Component {...props} /> : null;
  };
}

export function useAdminAuth() {
  const { user } = useAuth();
  return user && ['host', 'super_admin'].includes(user.role);
}

export function useHostAuth() {
  const { user } = useAuth();
  return user && ['host', 'super_admin'].includes(user.role);
}

export function useSuperAdminAuth() {
  const { user } = useAuth();
  return user && user.role === 'super_admin';
}
