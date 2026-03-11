'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { useAuth, useAdminAuth, useHostAuth } from '@/hooks/useUnifiedAuth';
import { Home, Settings, Users, Plus, Briefcase, ShieldCheck, ArrowRight, X } from 'lucide-react';

export function UnifiedNavigation() {
  const { user, switchToRole } = useAuth();
  const isAdmin = useAdminAuth();
  const isHost = useHostAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-6 right-6 z-50 flex flex-col gap-3 md:hidden">
      {/* Main Navigation */}
      <div className="bg-bnb-dark/95 backdrop-blur-md rounded-2xl border border-bnb-silver/20 p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">Quick Access</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Close mobile nav if open
              const mobileNav = document.getElementById('mobile-nav');
              if (mobileNav) {
                mobileNav.classList.add('hidden');
              }
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Role-based Navigation */}
        <div className="space-y-2">
          {isAdmin && (
            <>
              <Link href="/admin/assets" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Home className="w-4 h-4 text-bnb-accent" />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-bnb-cream">Admin Dashboard</div>
                  <div className="text-xs text-bnb-silver/50">Manage properties & settings</div>
                </div>
                <ArrowRight className="w-4 h-4 text-bnb-silver/40" />
              </Link>

              <Link href="/admin/users" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Users className="w-4 h-4 text-bnb-accent" />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-bnb-cream">User Management</div>
                  <div className="text-xs text-bnb-silver/50">Manage users & roles</div>
                </div>
                <ArrowRight className="w-4 h-4 text-bnb-silver/40" />
              </Link>
            </>
          )}

          {isHost && (
            <>
              <Link href="/host/homes" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Briefcase className="w-4 h-4 text-bnb-accent" />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-bnb-cream">My Properties</div>
                  <div className="text-xs text-bnb-silver/50">View & manage listings</div>
                </div>
                <ArrowRight className="w-4 h-4 text-bnb-silver/40" />
              </Link>

              <Link href="/host/homes/create" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Plus className="w-4 h-4 text-bnb-accent" />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-bnb-cream">Create Property</div>
                  <div className="text-xs text-bnb-silver/50">Add new listing</div>
                </div>
                <ArrowRight className="w-4 h-4 text-bnb-silver/40" />
              </Link>
            </>
          )}
        </div>

        {/* Role Switcher */}
        <div className="border-t border-bnb-silver/10 pt-3">
          <div className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Switch Role</div>
          <div className="flex gap-2">
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => switchToRole('host')}
                className="flex-1"
              >
                <Briefcase className="w-3 h-3" />
                Switch to Host
              </Button>
            )}
            
            {isHost && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => switchToRole('admin')}
                className="flex-1"
              >
                <ShieldCheck className="w-3 h-3" />
                Switch to Admin
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Desktop sidebar navigation
export function DesktopSidebar() {
  const { user } = useAuth();
  const isAdmin = useAdminAuth();
  const isHost = useHostAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="hidden lg:block fixed left-6 top-28 bottom-6 w-64 bg-bnb-dark/95 backdrop-blur-md rounded-2xl border border-bnb-silver/20 z-40">
      <div className="p-6 h-full flex flex-col">
        {/* User Info */}
        <div className="flex items-center gap-3 mb-6 p-4 bg-bnb-silver/10 rounded-xl">
          <div className="w-10 h-10 bg-bnb-accent rounded-full flex items-center justify-center">
            <span className="text-white font-black text-sm font-bold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-bnb-cream truncate">{user.name}</div>
            <div className="text-xs text-bnb-silver/40 capitalize">{user.role.replace('_', ' ')}</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {isAdmin && (
            <>
              <Link href="/admin/assets" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Home className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm text-bnb-cream">Admin Dashboard</span>
              </Link>

              <Link href="/admin/users" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Users className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm text-bnb-cream">User Management</span>
              </Link>
            </>
          )}

          {isHost && (
            <>
              <Link href="/host/homes" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Briefcase className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm text-bnb-cream">My Properties</span>
              </Link>

              <Link href="/host/homes/create" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
                <Plus className="w-4 h-4 text-bnb-accent" />
                <span className="text-sm text-bnb-cream">Create Property</span>
              </Link>
            </>
          )}
        </nav>

        {/* Settings */}
        <div className="border-t border-bnb-silver/10 pt-4">
          <Link href="/settings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-silver/10 transition-colors">
            <Settings className="w-4 h-4 text-bnb-silver/60" />
            <span className="text-sm text-bnb-silver/60">Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
