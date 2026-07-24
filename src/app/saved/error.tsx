'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error to monitoring service
    console.error('[Page Error]', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="bg-white border border-surface-200 shadow-sm rounded-2xl p-8 max-w-md w-full text-center space-y-5">
        <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto">
          <span className="text-error text-2xl" aria-hidden="true">⚠</span>
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Something went wrong</h2>
          <p className="text-surface-500 text-sm leading-relaxed">
            An unexpected error occurred. Please try again or contact support if the issue persists.
          </p>
          {error.digest && (
            <p className="text-surface-500 text-xs font-mono mt-2">
              Error ID: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={reset}
            className="bg-brand text-white hover:bg-brand-600 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-surface-300 text-surface-700 hover:bg-surface-100 transition-colors"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
