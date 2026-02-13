'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const { subscription, isLoading: subLoading } = useSubscription();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuClick = () => setSidebarOpen(!sidebarOpen);
  const handleSidebarClose = () => setSidebarOpen(false);

  useEffect(() => {
    // Side effect for navigation must happen inside useEffect to avoid render-cycle errors
    // IMPORTANT: Super Admins should NOT access /admin - they have their own /super-admin route
    if (!authLoading && (!user || user.role !== 'host')) {
      router.push('/login?redirect=/admin');
    }
  }, [user, authLoading, router]);

  if (authLoading || subLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  // Prevent flash of content if user is unauthorized
  if (!user || user.role !== 'host') {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#1C1917] flex overflow-hidden">
      <AdminSidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <AdminTopbar onMenuClick={handleMenuClick} />

        <main className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
          {/* Subscription Status Banner for Admins */}
          {!subLoading && subscription?.Plan?.name === 'Starter' && (
            <div className="mb-8 p-6 rounded-[32px] bg-bnb-accent/10 border border-bnb-accent/20 flex flex-col md:flex-row items-center justify-between gap-6 animate-in slide-in-from-top-4">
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
        </main>
      </div>
    </div>
  );
}
