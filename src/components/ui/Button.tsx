'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonProps = Omit<HTMLMotionProps<'button'>, 'whileHover' | 'whileTap' | 'children'> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass' | 'danger' | 'neutral';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  isDisabled?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  fullWidth?: boolean;
  children: React.ReactNode;
  asChild?: boolean;
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  fullWidth = false,
  className = '',
  disabled,
  onClick,
  type = 'button',
  asChild = false,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  'aria-expanded': ariaExpanded,
  'aria-pressed': ariaPressed,
  ...rest
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent motion-safe:transition-all motion-reduce:transition-none touch-target-min';
  
  const disabledStyles = 'opacity-50 pointer-events-none cursor-not-allowed';
  
  const variants = {
    primary: 'bg-bnb-accent text-white hover:bg-bnb-primary-600 hover:shadow-lg hover:-translate-y-0.5 active:scale-95 focus-visible:ring-bnb-accent/50',
    secondary: 'bg-bnb-neutral-100 text-bnb-neutral-800 border-2 border-bnb-neutral-300 hover:bg-bnb-neutral-200 hover:border-bnb-neutral-400 hover:shadow-md active:scale-95 focus-visible:ring-bnb-neutral-400/50',
    outline: 'border-2 border-bnb-accent text-bnb-accent hover:bg-bnb-accent/10 hover:text-bnb-primary-700 hover:shadow-md active:scale-95 focus-visible:ring-bnb-accent/50',
    ghost: 'text-bnb-neutral-700 hover:bg-bnb-neutral-100 hover:text-bnb-neutral-900 active:scale-95 focus-visible:ring-bnb-neutral-400/50',
    glass: 'glass-panel text-bnb-text-primary hover:bg-white/25 border border-bnb-silver/30 active:scale-95 focus-visible:ring-bnb-accent/50',
    danger: 'bg-bnb-error text-white hover:bg-red-600 hover:shadow-lg hover:-translate-y-0.5 active:scale-95 focus-visible:ring-bnb-error/50',
    neutral: 'bg-bnb-neutral-700 text-bnb-text-primary hover:bg-bnb-neutral-600 hover:shadow-md active:scale-95 focus-visible:ring-bnb-neutral-400/50',
  };

  const sizes = {
    xs: 'px-3 py-1.5 text-xs gap-1.5',
    sm: 'px-4 py-2 text-sm gap-2',
    md: 'px-6 py-3 text-base gap-2',
    lg: 'px-8 py-4 text-lg gap-3',
    xl: 'px-10 py-5 text-xl gap-3',
  };

  const iconSizes = {
    xs: 14,
    sm: 16,
    md: 18,
    lg: 20,
    xl: 24,
  };

  const isButtonDisabled = isLoading || isDisabled || disabled;

  // Generate accessible description for screen readers
  const getAriaLabel = () => {
    if (ariaLabel) return ariaLabel;
    if (isLoading) return 'Loading, please wait';
    if (variant === 'primary') return 'Primary action button';
    if (variant === 'danger') return 'Delete action button';
    if (variant === 'secondary') return 'Secondary action button';
    return 'Action button';
  };

const getAriaDescribedBy = () => {
  if (ariaDescribedBy) return ariaDescribedBy;
  if (LeftIcon || RightIcon) return `${getAriaLabel()} with icon`;
  return undefined;
};


  return (
    <motion.button
      whileHover={!isButtonDisabled ? { scale: 1.02 } : undefined}
      whileTap={!isButtonDisabled ? { scale: 0.98 } : undefined}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        isButtonDisabled && disabledStyles,
        className
      )}
      disabled={isButtonDisabled}
      onClick={onClick}
      type={type}
      aria-label={getAriaLabel()}
      aria-describedby={getAriaDescribedBy()}
      aria-expanded={ariaExpanded}
      aria-pressed={ariaPressed}
      aria-busy={isLoading}
      {...rest}
    >
      {isLoading ? (
        <Loader2 
          className={cn('animate-spin', LeftIcon && 'mr-0', RightIcon && 'ml-0')}
          size={iconSizes[size]}
          aria-hidden="true"
        />
      ) : LeftIcon ? (
        <LeftIcon 
          className="flex-shrink-0"
          size={iconSizes[size]}
          aria-hidden="true"
        />
      ) : null}
      
      <span className="truncate" aria-hidden={isLoading}>
        {children}
      </span>
      
      {RightIcon && !isLoading ? (
        <RightIcon 
          className="flex-shrink-0"
          size={iconSizes[size]}
          aria-hidden="true"
        />
      ) : null}
    </motion.button>
  );
};

// Button variants for specific use cases
export const PrimaryButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="primary" />
);

export const SecondaryButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="secondary" />
);

export const OutlineButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="outline" />
);

export const GhostButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="ghost" />
);

export const DangerButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="danger" />
);

export const GlassButton = (props: Omit<ButtonProps, 'variant'>) => (
  <Button {...props} variant="glass" />
);

// Button group for related actions
export const ButtonGroup: React.FC<{
  children: React.ReactNode;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}> = ({ children, className = '', orientation = 'horizontal' }) => {
  const groupStyles = orientation === 'horizontal' 
    ? 'flex flex-row gap-2' 
    : 'flex flex-col gap-2';
  
  return (
    <div className={cn(groupStyles, className)}>
      {children}
    </div>
  );
};
