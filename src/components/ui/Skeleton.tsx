import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Skeleton component — uses surface-200 base, no harsh white.
 * Matches page background tone (#E9ECEF equivalent via neutral-200).
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-neutral-200',
        className,
      )}
      {...props}
    />
  );
}

export function SkeletonText({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <Skeleton className={cn('h-3 rounded-full', className)} {...props} />;
}

export function SkeletonCard({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm', className)}
      {...props}
    >
      <Skeleton className="h-48 rounded-none bg-neutral-200" />
      <div className="space-y-3 p-5">
        <SkeletonText className="h-4 w-3/4" />
        <SkeletonText className="w-1/2" />
        <div className="flex items-center justify-between pt-3">
          <SkeletonText className="h-5 w-24" />
          <Skeleton className="h-9 w-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn('grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)}
      aria-label="Loading content..."
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

/** Circle skeleton — for avatars */
export function SkeletonCircle({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <Skeleton
      className={cn('rounded-full flex-shrink-0', className)}
      style={{ width: size, height: size }}
    />
  );
}

/** Full page loading skeleton for detail pages (rooms/[id], experiences/[id]) */
export function SkeletonDetailPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-[400px] md:h-[480px] rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-4" style={{ width: `${70 + (i % 3) * 10}%` }} />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
