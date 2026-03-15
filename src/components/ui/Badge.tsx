import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary' | 'secondary';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  icon?: LucideIcon;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

export const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className,
  icon: Icon,
  dot = false,
  removable = false,
  onRemove
}: BadgeProps) => {
  const baseClasses = 'inline-flex items-center font-semibold rounded-full transition-colors motion-safe:transition-all motion-reduce:transition-none';
  
  const sizeClasses = {
    xs: 'px-2 py-0.5 text-xs gap-1',
    sm: 'px-2.5 py-1 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2'
  };

  const variantClasses = {
    default: 'bg-bnb-glass/60 text-bnb-text-primary border border-bnb-silver/30',
    primary: 'bg-bnb-accent/20 text-bnb-accent border border-bnb-accent/30',
    secondary: 'bg-bnb-neutral-100 text-bnb-neutral-800 border border-bnb-neutral-300',
    success: 'bg-bnb-success/20 text-bnb-success-800 border border-bnb-success/30',
    warning: 'bg-bnb-warning/20 text-bnb-warning-800 border border-bnb-warning/30',
    error: 'bg-bnb-error/20 text-bnb-error-800 border border-bnb-error/30',
    info: 'bg-bnb-info/20 text-bnb-info-800 border border-bnb-info/30',
    neutral: 'bg-bnb-glass/60 text-bnb-text-secondary border border-bnb-silver/30',
  };

  return (
    <span className={cn(
      baseClasses,
      sizeClasses[size],
      variantClasses[variant],
      className
    )}>
      {dot && (
        <span className={cn(
          'w-2 h-2 rounded-full',
          variant === 'success' && 'bg-green-500',
          variant === 'warning' && 'bg-amber-500',
          variant === 'error' && 'bg-red-500',
          variant === 'info' && 'bg-blue-500',
          variant === 'primary' && 'bg-primary-500',
          variant === 'secondary' && 'bg-secondary-500',
          variant === 'default' && 'bg-neutral-500',
          variant === 'neutral' && 'bg-gray-500'
        )} />
      )}
      
      {Icon && <Icon className="w-3 h-3" aria-hidden="true" />}
      
      <span className="truncate">{children}</span>
      
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-1 p-0.5 rounded-full hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-current"
          aria-label="Remove badge"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
};

// Status badge for booking/payment status
export const StatusBadge: React.FC<{
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'paid' | 'unpaid' | 'processing';
  className?: string;
}> = ({ status, className }) => {
  const statusConfig = {
    pending: { variant: 'warning' as const, label: 'Pending' },
    confirmed: { variant: 'success' as const, label: 'Confirmed' },
    completed: { variant: 'success' as const, label: 'Completed' },
    cancelled: { variant: 'error' as const, label: 'Cancelled' },
    paid: { variant: 'success' as const, label: 'Paid' },
    unpaid: { variant: 'error' as const, label: 'Unpaid' },
    processing: { variant: 'info' as const, label: 'Processing' },
  };

  const config = statusConfig[status];
  
  return (
    <Badge variant={config.variant} size="sm" className={className}>
      {config.label}
    </Badge>
  );
};

// Rating badge
export const RatingBadge: React.FC<{
  rating: number;
  maxRating?: number;
  showDecimal?: boolean;
  className?: string;
}> = ({ rating, maxRating = 5, showDecimal = true, className }) => (
  <Badge variant="default" size="sm" className={cn('gap-1', className)}>
    <span className="text-amber-500">★</span>
    <span>
      {showDecimal ? rating.toFixed(1) : Math.floor(rating)}
      {maxRating !== 5 && `/${maxRating}`}
    </span>
  </Badge>
);

// Price badge
export const PriceBadge: React.FC<{
  price: number;
  currency?: string;
  period?: string;
  className?: string;
}> = ({ price, currency = 'USD', period, className }) => (
  <Badge variant="primary" size="md" className={cn('font-bold', className)}>
    {new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(price)}
    {period && <span className="font-normal text-xs ml-1">/{period}</span>}
  </Badge>
);

// Category badge
export const CategoryBadge: React.FC<{
  category: string;
  color?: string;
  className?: string;
}> = ({ category, color, className }) => (
  <Badge 
    variant={color ? 'default' : 'neutral'} 
    size="sm" 
    className={cn(
      color && `bg-${color}-100 text-${color}-800 border-${color}-200`,
      className
    )}
  >
    {category}
  </Badge>
);

// Notification badge (for showing count on icons)
export const NotificationBadge: React.FC<{
  count: number;
  maxCount?: number;
  showZero?: boolean;
  className?: string;
}> = ({ count, maxCount = 99, showZero = false, className }) => {
  if (!showZero && count === 0) return null;
  
  const displayCount = count > maxCount ? `${maxCount}+` : count;
  
  return (
    <span 
      className={cn(
        'absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1',
        className
      )}
      aria-label={`${count} notifications`}
    >
      {displayCount}
    </span>
  );
};
