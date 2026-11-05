import type { Metadata, Viewport } from 'next';
import React from 'react';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppShell } from './app-shell';
import Script from 'next/script';

// ─── Fonts ───────────────────────────────────────────────────────────────────

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

// ─── SEO Metadata ─────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: 'Hearth — Find Your Perfect Stay',
    template: '%s | Hearth',
  },
  description:
    'Kenya\'s premier property rental platform. Find studios, apartments, and villas in Nairobi, Mombasa, Kisumu and beyond. Pay securely with M-Pesa.',
  keywords: [
    'rental Kenya',
    'Hearth',
    'accommodation Nairobi',
    'studio Mombasa',
    'vacation rental Kisumu',
    'M-Pesa booking',
    'short-term rental Kenya',
    'holiday accommodation Kenya',
  ],
  authors: [{ name: 'Hearth' }],
  creator: 'Hearth',
  publisher: 'Hearth',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://hearth.co.ke'),
  openGraph: {
    type: 'website',
    locale: 'en_KE',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://hearth.co.ke',
    siteName: 'Hearth',
    title: 'Hearth — Find Your Perfect Stay',
    description:
      'Find studios, apartments, and villas in Nairobi, Mombasa, Kisumu. Pay with M-Pesa.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Hearth',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hearth — Find Your Perfect Stay',
    description: 'Find studios, apartments, and villas in Kenya. Pay with M-Pesa.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.png',
    apple: '/favicon.png',
    shortcut: '/favicon.png',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
  themeColor: 'rgb(255, 56, 92)', // MIRA brand color (bnb-rausch)
};

// ─── Root Layout ───────────────────────────────────────────────────────────────

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${inter.variable} ${plusJakarta.variable}`}
    >
      <head>
        {/* Google Sign-In */}
        <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" />

        {/* DNS prefetch for external assets */}
        <link rel="dns-prefetch" href="//images.unsplash.com" />
        <link rel="dns-prefetch" href="//res.cloudinary.com" />
        <link rel="dns-prefetch" href="//accounts.google.com" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />

        {/* Service Worker registration */}
        <Script
          id="service-worker-registration"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js');}`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
