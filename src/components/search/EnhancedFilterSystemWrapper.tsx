'use client';

import { Suspense } from 'react';
import { EnhancedFilterSystem } from './EnhancedFilterSystem';
import { Loader2 } from 'lucide-react';

interface FilterState {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceRange: [number, number];
  amenities: string[];
  propertyType: string;
  rating: number | null;
  quickFilters: string[];
}

interface EnhancedFilterSystemWrapperProps {
  onFiltersChange: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
  className?: string;
}

export function EnhancedFilterSystemWrapper({ 
  onFiltersChange, 
  initialFilters, 
  className 
}: EnhancedFilterSystemWrapperProps) {
  return (
    <Suspense 
      fallback={
        <div className="flex items-center justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-bnb-accent" />
        </div>
      }
    >
      <EnhancedFilterSystem 
        onFiltersChange={onFiltersChange}
        initialFilters={initialFilters}
        className={className}
      />
    </Suspense>
  );
}
