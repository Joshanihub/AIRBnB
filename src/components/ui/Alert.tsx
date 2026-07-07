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
  info: 'border-info/20 bg-info/10 text-info',
  success: 'border-success/20 bg-success/10 text-green-200',
  warning: 'border-bnb-accent/25 bg-bnb-accent/10 text-bnb-cream',
  error: 'border-bnb-error/25 bg-bnb-error/10 text-bnb-cream',
};

export const Alert = ({ variant = 'info', className, children }: AlertProps) => (
  <div className={cn('rounded-xl border px-4 py-3 text-sm', variants[variant], className)}>
    {children}
  </div>
);
