 'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useUnifiedAuth';
import type { Role } from '@/types';

type AccessRole = Role | 'admin' | 'support';

export function useRoleAccess(requiredRoles: AccessRole[], redirectTo = '/login') {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}&error=not_authenticated`);
        return;
      }

      // Check if user has access based on role hierarchy
      const hasAccess = checkRoleAccess(user.role, requiredRoles);

      if (!hasAccess) {
        router.push(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}&error=insufficient_permissions`);
        return;
      }
    }
  }, [user, isLoading, requiredRoles, redirectTo, router]);

  return {
    user,
    isLoading,
    hasAccess: user ? checkRoleAccess(user.role, requiredRoles) : false
  };
}

// Role hierarchy: super_admin > host > client
function checkRoleAccess(userRole: AccessRole, requiredRoles: AccessRole[]): boolean {
  // Super admin can access everything
  if (userRole === 'super_admin') {
    return true;
  }
  
  // Host can access host-level and client-level features
  if (userRole === 'host') {
    return requiredRoles.includes('host') || requiredRoles.includes('client');
  }
  
  // Client can only access client-level features
  if (userRole === 'client') {
    return requiredRoles.includes('client');
  }
  
  return false;
}
