'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}

export function RouteError({ error, reset, title = 'Something went wrong' }: RouteErrorProps) {
  useEffect(() => {
    console.error('[Route Error]', error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#F8F9FA] p-6">
      <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-[#1A1A2E]">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          The page could not finish loading. Try again, or return home if the problem continues.
        </p>
        {error.digest && (
          <p className="mt-3 break-all rounded-lg bg-neutral-50 px-3 py-2 font-mono text-xs text-neutral-500">
            Error ID: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#E04A0F] focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] focus:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] focus:ring-offset-2"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Go home
          </Link>
        </div>
      </section>
    </main>
  );
}
