'use client';

import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ToastProvider, useToast } from './ui';

import { ShareModalProvider } from '@/hooks/useShareModal';
import { TranslationProvider } from '@/hooks/useTranslation';

function AppErrorListener() {
  const { error } = useToast();
  useEffect(() => {
    const handleError = (e: any) => {
      error(e.detail?.message || 'Unable to reach the server. Please check your connection or try again later.', {
        title: e.detail?.title || 'Connection Error',
        duration: 8000
      });
    };
    window.addEventListener('app-error', handleError);
    return () => window.removeEventListener('app-error', handleError);
  }, [error]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TranslationProvider>
        <ShareModalProvider>
          <ToastProvider>
            <AppErrorListener />
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
          </ToastProvider>
        </ShareModalProvider>
      </TranslationProvider>
    </QueryClientProvider>
  );
}
