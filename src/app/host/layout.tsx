'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { BarChart3, Home, Calendar, DollarSign, HelpCircle } from 'lucide-react';

export default function HostLayout({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuClick = () => setSidebarOpen(!sidebarOpen);
  const handleSidebarClose = () => setSidebarOpen(false);

  useEffect(() => {
    // Allow host, admin, super_admin users
    // Block client users from accessing host features
    if (!authLoading && (!user || (user.role !== 'host' && user.role !== 'admin' && user.role !== 'super_admin'))) {
      router.push('/login?redirect=/host');
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  // Prevent flash of content if user is unauthorized
  if (!user || (user.role !== 'host' && user.role !== 'admin' && user.role !== 'super_admin')) {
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
            <div className="max-w-[1600px] mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
