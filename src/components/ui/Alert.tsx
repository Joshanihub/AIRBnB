'use client';

import React from 'react';
import { cn } from '@/lib/utils';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

type AlertProps = {
  variant?: AlertVariant;
  className?: string;
  children: React.ReactNode;
};

const variants: Record<AlertVariant, string> = {
  info: 'border-blue-500/20 bg-blue-500/10 text-blue-200',
  success: 'border-green-500/20 bg-green-500/10 text-green-200',
  warning: 'border-bnb-accent/25 bg-bnb-accent/10 text-bnb-cream',
  error: 'border-bnb-error/25 bg-bnb-error/10 text-bnb-cream',
};

export const Alert = ({ variant = 'info', className, children }: AlertProps) => (
  <div className={cn('rounded-xl border px-4 py-3 text-sm', variants[variant], className)}>
    {children}
  </div>
);
