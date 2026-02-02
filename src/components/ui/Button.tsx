import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
}

export const Button = ({
  className,
  variant = 'primary',
  size = 'md',
  isLoading,
  children,
  disabled,
  ...props
}: ButtonProps) => {
  const variants = {
    primary: 'bg-bnb-accent text-bnb-cream hover:bg-bnb-accent/90 hover:shadow-[0_20px_40px_-10px_rgba(235,94,40,0.3)] active:scale-[0.98]',
    secondary: 'bg-bnb-silver text-bnb-dark hover:bg-bnb-cream active:scale-[0.98]',
    glass: 'glass-panel border-white/10 hover:bg-white/5 active:scale-[0.98]',
    ghost: 'text-bnb-silver hover:bg-white/5 active:scale-[0.98]',
    danger: 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white active:scale-[0.98]',
  };

  const sizes = {
    sm: 'h-10 px-5 text-[10px] font-black uppercase tracking-[0.15em] leading-none',
    md: 'h-12 px-8 text-[11px] font-black uppercase tracking-[0.2em] leading-none',
    lg: 'h-14 px-10 text-xs font-black uppercase tracking-[0.2em] leading-none',
    xl: 'h-16 px-14 text-sm font-black uppercase tracking-[0.25em] leading-none',
  };

  return (
    <button
      className={cn(
        'relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-2xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap select-none',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-inherit z-10">
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
        </div>
      )}
      <span className={cn('flex items-center gap-3 transition-all duration-300', isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100')}>
        {children}
      </span>
    </button>
  );
};
