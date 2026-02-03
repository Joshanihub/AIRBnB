'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';

type Role = 'super_admin' | 'host' | 'client';

export function useRoleAccess(requiredRoles: Role[], redirectTo = '/login') {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}&error=not_authenticated`);
        return;
      }

      if (!requiredRoles.includes(user.role as Role)) {
        router.push(`${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}&error=insufficient_permissions`);
        return;
      }
    }
  }, [user, isLoading, requiredRoles, redirectTo, router]);

  return {
    user,
    isLoading,
    hasAccess: user ? requiredRoles.includes(user.role as Role) : false
  };
}
