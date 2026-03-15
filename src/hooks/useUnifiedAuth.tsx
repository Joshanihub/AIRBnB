import { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// Unified user types for all systems
export type UnifiedUser = {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'host' | 'admin' | 'super_admin' | 'support';
  avatar?: string;
  profile_picture_url?: string;
  is_verified?: boolean;
  isOnline?: boolean;
  lastSeen?: Date;
  preferred_language?: string;
  preferred_currency?: string;
};

// Unified authentication context
interface AuthContextType {
  user: UnifiedUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
  switchToRole: (role: 'admin' | 'host') => void;
}

// Permission system for unified access control
export type Permission = 
  | 'view_admin_dashboard'
  | 'view_host_properties' 
  | 'create_property'
  | 'manage_properties'
  | 'view_analytics'
  | 'manage_users'
  | 'super_admin_access';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Role-based permissions
const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  'client': ['view_analytics'],
  'host': ['view_host_properties', 'create_property', 'manage_properties', 'view_analytics'],
  'admin': ['view_admin_dashboard', 'view_host_properties', 'create_property', 'manage_properties', 'view_analytics', 'manage_users'],
  'super_admin': ['view_admin_dashboard', 'view_host_properties', 'create_property', 'manage_properties', 'view_analytics', 'manage_users', 'super_admin_access'],
  'support': ['view_analytics', 'manage_users']
};

export function useUnifiedAuth() {
  const [state, setState] = useState<{
    user: UnifiedUser | null;
    token: string | null;
    isLoading: boolean;
  }>({
    user: null,
    token: null,
    isLoading: true
  });

  const router = useRouter();

  // Initialize auth on mount and sync with localStorage changes
  useEffect(() => {
    const updateAuthState = () => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('bnb_token');
        const userStr = localStorage.getItem('bnb_user');
        
        if (token && userStr) {
          try {
            const user = JSON.parse(decodeURIComponent(userStr)) as UnifiedUser;
            setState({ user, token, isLoading: false });
          } catch (error) {
            console.error('Failed to parse user data:', error);
            setState({ user: null, token: null, isLoading: false });
          }
        } else {
          setState({ user: null, token: null, isLoading: false });
        }
      } else {
        setState({ user: null, token: null, isLoading: false });
      }
    };

    // Initial check
    updateAuthState();

    // Listen for storage changes (for cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'bnb_token' || e.key === 'bnb_user') {
        updateAuthState();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically for local changes (for same-tab updates)
    const interval = setInterval(updateAuthState, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Unified login function
  const login = async (email: string, password: string): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      const { token, user } = data;

      // Store auth data
      localStorage.setItem('bnb_token', token);
      localStorage.setItem('bnb_user', encodeURIComponent(JSON.stringify(user)));
      localStorage.setItem('bnb_refresh_token', data.refreshToken || '');

      setState({ user, token, isLoading: false });
    } catch (error) {
      console.error('Login error:', error);
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  // Unified logout function
  const logout = () => {
    localStorage.removeItem('bnb_token');
    localStorage.removeItem('bnb_user');
    localStorage.removeItem('bnb_refresh_token');
    localStorage.removeItem('admin_token');
    
    setState({ user: null, token: null, isLoading: false });
    router.push('/login');
  };

  // Permission checking
  const hasPermission = (permission: Permission): boolean => {
    if (!state.user) return false;
    const userPermissions = ROLE_PERMISSIONS[state.user.role] || [];
    return userPermissions.includes(permission);
  };

  // Role switching for seamless navigation
  const switchToRole = (targetRole: 'admin' | 'host') => {
    if (!state.user) return;
    
    // Check if user has the target role permission
    const canSwitch = 
      (targetRole === 'admin' && hasPermission('view_admin_dashboard')) ||
      (targetRole === 'host' && hasPermission('view_host_properties'));
    
    if (canSwitch) {
      // Navigate to the appropriate system
      if (targetRole === 'admin') {
        router.push('/admin/assets');
      } else if (targetRole === 'host') {
        router.push('/host/homes');
      }
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    hasPermission,
    switchToRole,
  };

  return value;
}

// Hook to consume auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Auth Provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useUnifiedAuth();
  
  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

// Higher-order component for route protection
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  requiredPermissions?: Permission[]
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
        const hasAllPermissions = requiredPermissions.every(permission => hasPermission(permission));
        if (!hasAllPermissions) {
          router.push('/unauthorized');
          return;
        }
      }
    }, [user, router, hasPermission]);

    if (!user) return null;
    
    const hasAllPermissions = requiredPermissions 
      ? requiredPermissions.every(permission => hasPermission(permission))
      : true;

    return hasAllPermissions ? <Component {...props} /> : null;
  };
}

// Route protection hooks for specific areas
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
