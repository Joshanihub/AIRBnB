'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type ProgressProps = {
  value: number;
  max?: number;
  className?: string;
};

export const Progress = ({ value, max = 100, className }: ProgressProps) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-bnb-silver/15', className)}>
      <div
        className="h-full rounded-full bg-bnb-accent transition-[width] duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};
