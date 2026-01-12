import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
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
    // base: #EB5E28, hover: #252422
    primary: 'bg-accent text-primary hover:bg-dark hover:shadow-2xl hover:shadow-accent/20 active:scale-95',
    // base: #252422, hover: #EB5E28
    secondary: 'bg-dark text-primary hover:bg-accent hover:shadow-xl active:scale-95',
    glass: 'glass text-text-main hover:bg-white/80 border-secondary/40 active:scale-95',
    ghost: 'bg-transparent hover:bg-secondary/20 text-text-main',
    danger: 'bg-red-500 text-white hover:bg-red-600 active:scale-95',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs rounded-xl',
    md: 'px-8 py-3 text-sm rounded-2xl',
    lg: 'px-10 py-4 text-base rounded-[20px]',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-bold transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin mr-2" />
      ) : null}
      {children}
    </button>
  );
};
