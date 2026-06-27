'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RoomsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('[Rooms Error]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-xl font-bold text-[#1A1A2E] mb-2">Couldn't load this listing</h1>
        <p className="text-gray-500 text-sm mb-6">
          This property may have been removed or there was a network issue. Please try again.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={reset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5A1F] text-white
                       text-sm font-medium hover:bg-[#E04A0F] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
          <Link
            href="/rooms"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#1A1A2E]
                       text-sm font-medium border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Home className="w-4 h-4" />
            Browse rooms
          </Link>
        </div>
      </div>
    </div>
  );
}
