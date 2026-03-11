'use client';

import Link from 'next/link';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="relative mb-8">
          <h1 className="text-9xl font-black text-white/5 tracking-tighter">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-bnb-accent/10 p-4 rounded-3xl backdrop-blur-xl border border-bnb-accent/20">
              <Search className="w-12 h-12 text-bnb-accent" />
            </div>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-bnb-cream mb-4 tracking-tight">Stay Not Found</h2>
        <p className="text-bnb-silver/60 mb-10 leading-relaxed">
          The page you&apos;re looking for has drifted out to sea. Let&apos;s get you back to safe shores.
        </p>

        <div className="flex flex-col gap-4">
          <Link href="/">
            <Button className="btn-primary w-full py-4 gap-2">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/rooms">
            <Button variant="ghost" className="btn-glass w-full py-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Explore All Stays
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
