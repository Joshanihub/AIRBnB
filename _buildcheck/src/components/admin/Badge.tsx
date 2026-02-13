import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  className?: string;
}

export const Badge = ({ children, variant = 'neutral', className }: BadgeProps) => {
  const variants = {
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    warning: 'bg-bnb-accent/10 text-bnb-accent border-bnb-accent/20',
    error: 'bg-red-500/10 text-red-400 border-red-500/20',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    neutral: 'bg-white/5 text-bnb-silver border-white/10',
  };

  return (
    <span className={clsx(
      'px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all duration-300',
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};
