'use client';

import { ReactNode } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { TranslationProvider } from '@/hooks/useTranslation';

export function Providers({ children }: { children: ReactNode }) {
  // We initialize the subscription hook at the root to ensure gating is available globally
  const { isLoading } = useSubscription();

  return (
    <TranslationProvider>
      {children}
    </TranslationProvider>
  );
}
