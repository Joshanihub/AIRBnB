'use client';

import React from "react";
import { usePathname } from "next/navigation";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav, MobileFAB } from "@/components/layout/MobileBottomNav";
import { AuthProvider } from "@/hooks/useUnifiedAuth";
import { Providers } from "./providers";
import { TranslationProvider } from "@/hooks/useTranslation";
import { AdminLoginWrapper } from "@/components/admin/AdminLoginWrapper";
import { GlobalShareModal } from "@/components/GlobalShareModal";

// Handle browser extension hydration issues
const useBrowserExtensionFix = () => {
  React.useEffect(() => {
    // Remove browser extension attributes that cause hydration mismatch
    const attributesToRemove = [
      'data-new-gr-c-s-check-loaded',
      'data-gr-ext-installed',
      'cz-shortcut-listen'
    ];
    
    attributesToRemove.forEach(attr => {
      if (document.body.hasAttribute(attr)) {
        document.body.removeAttribute(attr);
      }
    });
  }, []);
};

// Memoize components to prevent unnecessary re-renders
const MemoizedHeader = React.memo(Header);
const MemoizedFooter = React.memo(Footer);
const MemoizedMobileBottomNav = React.memo(MobileBottomNav);
const MemoizedMobileFAB = React.memo(MobileFAB);
const MemoizedAdminLoginWrapper = React.memo(AdminLoginWrapper);
const MemoizedGlobalShareModal = React.memo(GlobalShareModal);

// Performance tracking only in development
const usePerformanceTracking = (componentName: string) => {
  React.useLayoutEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      const startTime = performance.now();
      
      return () => {
        const endTime = performance.now();
        const renderTime = endTime - startTime;
        
        if (renderTime > 16.67) { // More than 60fps
          console.warn(`Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`);
        }
      };
    }
  }, [componentName]);
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  usePerformanceTracking('RootLayout');
  useBrowserExtensionFix();
  const pathname = usePathname();
  const usesAppShell =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/host') ||
    pathname?.startsWith('/super-admin');

  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
        <title>BNB Global SaaS — Future of Hospitality</title>
        <meta name="description" content="Experience-driven, trust-first hospitality platform for global market." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#EB5E28" />
        <meta name="msapplication-TileColor" content="#EB5E28" />
        <link rel="icon" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        
        {/* Preload critical resources */}
        <link rel="dns-prefetch" href="//images.unsplash.com" />
        <link rel="dns-prefetch" href="//ui-avatars.com" />
        <link rel="dns-prefetch" href="//accounts.google.com" />
        
        {/* Preconnect for critical domains */}
        <link rel="preconnect" href="https://api.unsplash.com" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        
        {/* Core Web Vitals */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js'); }`
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <TranslationProvider>
            <Providers>
              <div className="min-h-screen bg-bnb-dark">
                <MemoizedAdminLoginWrapper />
                {!usesAppShell && <MemoizedHeader />}
                
                <main id="main-content" className="flex-1">
                  {children}
                </main>
                
                {!usesAppShell && <MemoizedFooter />}
                
                {/* Mobile Navigation */}
                {!usesAppShell && <MemoizedMobileBottomNav />}
                {!usesAppShell && <MemoizedMobileFAB />}
                
                {/* Global Modals */}
                <MemoizedGlobalShareModal />
              </div>
            </Providers>
          </TranslationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
