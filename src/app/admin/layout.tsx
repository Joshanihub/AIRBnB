'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter, usePathname } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const { subscription, isLoading: subLoading } = useSubscription();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const handleMenuClick = () => setSidebarOpen(!sidebarOpen);
  const handleSidebarClose = () => setSidebarOpen(false);

  // Only check auth after client-side hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Check if user is authenticated and has admin access
  useEffect(() => {
    if (!isClient || authLoading) return; // Wait for hydration and auth to settle

    // ALLOW /admin/login and /admin/login-hidden to bypass auth check (login pages)
    if (pathname === '/admin/login' || pathname === '/admin/login-hidden') {
      console.log('[AdminLayout] On login page, skipping auth check');
      return;
    }

    // Check localStorage for admin token (set by /admin/login page)
    const hasAdminToken = !!localStorage.getItem('admin_token');
    const adminUser = localStorage.getItem('admin_user');

    console.log('[AdminLayout] Auth check:', {
      isClient,
      authLoading,
      hasAdminToken,
      userEmail: user?.email,
      userRole: user?.role,
      pathname,
    });

    // If no admin token was set by /admin/login page, redirect
    if (!hasAdminToken) {
      console.warn('[AdminLayout] No admin token found, redirecting to admin login');
      router.push('/admin/login');
      return;
    }

    // Verify user role is admin-level
    const validAdminRoles = ['admin', 'host', 'staff', 'gatekeeper', 'super_admin'];
    if (user && !validAdminRoles.includes(user.role)) {
      console.warn('[AdminLayout] User does not have admin role:', user.role);
      router.push('/admin/login?error=insufficient_permissions');
      return;
    }

    console.log('[AdminLayout] ✓ Admin access verified for:', user?.email);
  }, [isClient, authLoading, user, router, pathname]);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  if (authLoading || subLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  // ALLOW login pages to render without authentication
  if (pathname === '/admin/login' || pathname === '/admin/login-hidden') {
    return <>{children}</>;
  }

  // Don't render dashboard content until auth is verified
  const hasAdminToken = !!localStorage.getItem('admin_token');
  if (!hasAdminToken) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bnb-dark via-bnb-dark/95 to-bnb-dark flex overflow-hidden">
      <AdminSidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <AdminTopbar onMenuClick={handleMenuClick} />

        <main className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
          {/* Background decorative elements */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-bnb-accent/2 rounded-full blur-3xl"></div>
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-bnb-accent/2 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-bnb-primary-600/1 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>

          <div className="relative z-10">
          {/* Subscription Status Banner for Admins */}
          {!subLoading && subscription?.Plan?.name === 'Starter' && (
            <div className="mb-8 p-6 rounded-[32px] glass-panel border border-bnb-accent/20 bg-bnb-accent/[0.02] flex flex-col md:flex-row items-center justify-between gap-6 animate-in slide-in-from-top-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/20 flex items-center justify-center text-bnb-accent">
                  <Lock size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-bnb-cream">You are on the Starter Plan</h4>
                  <p className="text-xs text-bnb-silver/60">Unlock Smart Pricing, Advanced Analytics, and Multi-property tools with Pro.</p>
                </div>
              </div>
              <Button onClick={() => router.push('/pricing')} className="btn-primary h-12 px-8 whitespace-nowrap gap-2">
                <Sparkles size={16} /> Upgrade to Pro
              </Button>
            </div>
          )}

            <div className="max-w-[1600px] mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
