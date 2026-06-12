'use client';

import { ReactNode } from 'react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ShareModalProvider } from '@/hooks/useShareModal';
import { ModalOverlayProvider } from '@/components/providers/ModalOverlayProvider';
import { queryClient } from '@/lib/query-client';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ShareModalProvider>
        <ModalOverlayProvider>
          {children}
          {process.env.NODE_ENV === 'development' && (
            <ReactQueryDevtools initialIsOpen={false} />
          )}
        </ModalOverlayProvider>
      </ShareModalProvider>
    </QueryClientProvider>
  );
}
