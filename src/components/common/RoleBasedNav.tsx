'use client';

import { useAuth } from '@/hooks/useUnifiedAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Settings, BarChart3, Users, Shield } from 'lucide-react';

export function RoleBasedNav() {
  const { user } = useAuth();

  if (!user) return null;

  const isAdmin = user.role === 'super_admin' || user.role === 'host';

  return (
    <div className="flex items-center gap-4">
      {isAdmin && (
        <>
          <Link href="/admin">
            <Button variant="ghost" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          <Link href="/admin/settings/subscription">
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Subscription
            </Button>
          </Link>
        </>
      )}
      
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
        <Shield className="w-3 h-3 text-bnb-accent" />
        <span className="text-xs font-medium text-bnb-silver/60 capitalize">
          {user.role.replace('_', ' ')}
        </span>
      </div>
    </div>
  );
}
