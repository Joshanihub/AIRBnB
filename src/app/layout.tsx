"use client";

import React from "react";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/hooks/useAuth";
import { Providers } from "./providers";
import { AdminLoginWrapper } from "@/components/admin/AdminLoginWrapper";
import { performanceMonitor } from '@/lib/performance';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Track layout render performance
  const startTime = React.useRef<number>(0);
  
  React.useLayoutEffect(() => {
    startTime.current = performance.now();
  }, []);

  React.useEffect(() => {
    if (startTime.current > 0) {
      performanceMonitor.trackRender('RootLayout', startTime.current);
    }
  }, []);

  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <script src="https://accounts.google.com/gsi/client" async defer></script>
        <title>BNB Global SaaS — Future of Hospitality</title>
        <meta name="description" content="Experience-driven, trust-first hospitality platform for global market." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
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
            __html: `
              if('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js');
              }
            `
          }}
        />
      </head>
      <body className="bg-bnb-dark text-bnb-cream selection:bg-bnb-accent selection:text-white">
        <AuthProvider>
          <Providers>
            <AdminLoginWrapper />
            <Header />
            
            <main id="main-content" className="min-h-screen">
              {children}
            </main>
            
            <Footer />
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
