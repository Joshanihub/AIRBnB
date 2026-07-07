'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log to error monitoring service
    console.error('[Error Boundary]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1A1A2E] to-[#0F0F1A] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full text-center"
      >
        {/* Icon */}
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="w-20 h-20 rounded-2xl bg-red-500/20 border border-red-500/30 
                     flex items-center justify-center mx-auto mb-6"
        >
          <AlertTriangle className="w-10 h-10 text-red-400" />
        </motion.div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-white mb-3">
          Something went wrong
        </h1>
        <p className="text-bnb-silver/70 text-sm mb-2 leading-relaxed">
          We hit an unexpected error. This has been logged and our team is looking into it.
        </p>
        {process.env.NODE_ENV === 'development' && (
          <p className="text-xs text-red-400/80 font-mono bg-red-500/10 border border-red-500/20 
                        rounded-lg p-3 mb-6 text-left break-all">
            {error.message}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                       bg-[#FF5A1F] hover:bg-[#E04A0F] text-white font-medium
                       transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl
                       bg-white/10 hover:bg-white/20 text-white font-medium
                       border border-white/20 transition-all duration-200"
          >
            <Home className="w-4 h-4" />
            Go home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
