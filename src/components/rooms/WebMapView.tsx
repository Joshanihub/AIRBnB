'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Room } from '@/types';
import dynamic from 'next/dynamic';

// Simple dynamic import for the entire map
const SimpleMap = dynamic(() => import('./SimpleMap'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Loading map...</div>
});

interface WebMapViewProps {
  rooms: Room[];
}

export default function WebMapView({ rooms }: WebMapViewProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Defer setState to avoid synchronous setState within effect
    const timeoutId = setTimeout(() => setIsClient(true), 0);
    return () => clearTimeout(timeoutId);
  }, []);

  if (!isClient) {
    return (
      <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">
        Initializing map...
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">Loading map...</div>}>
      <SimpleMap rooms={rooms} />
    </Suspense>
  );
}
