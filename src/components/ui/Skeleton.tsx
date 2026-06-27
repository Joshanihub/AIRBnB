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
      className={cn('animate-pulse rounded-md bg-neutral-200/60 dark:bg-neutral-800/60', className)}
      {...props}
    />
  );
}
