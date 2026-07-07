import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Skeleton component to act as a placeholder while content loads.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg border border-neutral-200 bg-neutral-200 shadow-inner',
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
      className={cn('glass-panel overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100', className)}
      {...props}
    >
      <Skeleton className="h-48 rounded-none border-0 bg-neutral-300" />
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
    <div className={cn('grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}
