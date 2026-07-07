'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav, MobileFAB } from '@/components/layout/MobileBottomNav';
import { AuthProvider } from '@/hooks/useUnifiedAuth';
import { Providers } from './providers';
import { TranslationProvider } from '@/hooks/useTranslation';
import { AdminLoginWrapper } from '@/components/admin/AdminLoginWrapper';
import { GlobalShareModal } from '@/components/GlobalShareModal';
import { AIChatbot } from '@/components/intelligence/AIChatbot';

// Handle browser extension hydration issues
const useBrowserExtensionFix = () => {
  React.useEffect(() => {
    const attributesToRemove = [
      'data-new-gr-c-s-check-loaded',
      'data-gr-ext-installed',
      'cz-shortcut-listen',
    ];
    attributesToRemove.forEach((attr) => {
      if (document.body.hasAttribute(attr)) {
        document.body.removeAttribute(attr);
      }
    });
  }, []);
};

// Memoized layout components
const MemoizedHeader = React.memo(Header);
const MemoizedFooter = React.memo(Footer);
const MemoizedMobileBottomNav = React.memo(MobileBottomNav);
const MemoizedMobileFAB = React.memo(MobileFAB);
const MemoizedAdminLoginWrapper = React.memo(AdminLoginWrapper);
const MemoizedGlobalShareModal = React.memo(GlobalShareModal);

export function AppShell({ children }: { children: React.ReactNode }) {
  useBrowserExtensionFix();
  const pathname = usePathname();
  const usesAppShell =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/host') ||
    pathname?.startsWith('/super-admin');

  return (
    <AuthProvider>
      <TranslationProvider>
        <Providers>
          <div className="min-h-screen bg-bnb-dark">
            <MemoizedAdminLoginWrapper />
            {!usesAppShell && <MemoizedHeader />}

            <main id="main-content" className="flex-1 pt-6 md:pt-24">
              {children}
            </main>

            {!usesAppShell && <MemoizedFooter />}
            {!usesAppShell && <MemoizedMobileBottomNav />}
            {!usesAppShell && <MemoizedMobileFAB />}

            <MemoizedGlobalShareModal />
            {!usesAppShell && <AIChatbot />}
          </div>
        </Providers>
      </TranslationProvider>
    </AuthProvider>
  );
}
