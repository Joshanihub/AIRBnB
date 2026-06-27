import React from 'react';
import { cn } from '@/lib/utils';

interface PriceDisplayProps {
  amount: number;
  currency?: string;
  period?: string; // e.g., 'night'
  className?: string;
  amountClassName?: string;
}

export function PriceDisplay({
  amount,
  currency = 'KES',
  period,
  className,
  amountClassName,
}: PriceDisplayProps) {
  // Format the amount with commas for thousands
  const formattedAmount = new Intl.NumberFormat('en-KE').format(amount);

  return (
    <div className={cn('flex items-baseline', className)}>
      <span className="text-sm font-medium text-neutral-900 mr-1">{currency}</span>
      <span className={cn('text-lg font-bold text-brand-primary tracking-tight', amountClassName)}>
        {formattedAmount}
      </span>
      {period && (
        <span className="text-sm text-neutral-500 ml-1">
          / {period}
        </span>
      )}
    </div>
  );
}
