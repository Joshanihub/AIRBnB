'use client';

import { useAuth } from '@/hooks/useUnifiedAuth';

export function AuthLoadingWrapper({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-bnb-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-bnb-silver/60 text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
}
