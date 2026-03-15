import React from 'react';
import { cn } from '@/lib/utils';
import { MapPin } from 'lucide-react';
import { Button } from './Button';
import { Badge, StatusBadge } from './Badge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'elevated' | 'outlined' | 'filled' | 'modern' | 'premium';
  hover?: boolean;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: boolean;
  role?: React.AriaRole;
  shimmer?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  variant = 'default',
  hover = false,
  interactive = false,
  padding = 'md',
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  'aria-expanded': ariaExpanded,
  role,
  shimmer = false,
  glow = false,
  ...props
}) => {
  const baseClasses =
    'rounded-xl transition-all duration-200 motion-safe:transition-all motion-reduce:transition-none';

  const variantClasses = {
    default: 'bg-bnb-glass/60 border border-bnb-silver/40 shadow-sm',
    glass: 'glass-panel border border-bnb-silver/40',
    elevated: 'bg-bnb-glass/60 border border-bnb-silver/40 shadow-lg',
    outlined: 'bg-transparent border-2 border-bnb-silver/50',
    filled: 'bg-bnb-neutral-100 border border-bnb-silver/30',
    modern: 'bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg border border-white/30 shadow-2xl hover:shadow-3xl',
    premium: 'bg-gradient-to-br from-bnb-accent/5 via-bnb-glass/20 to-bnb-neutral-50/50 backdrop-blur-xl border border-bnb-accent/20 shadow-xl hover:shadow-2xl hover:border-bnb-accent/40',
  };

  const hoverClasses = hover ? 'hover:shadow-md hover:-translate-y-1' : '';
  const interactiveClasses = interactive
    ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 focus:ring-offset-2'
    : '';

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  const glowClasses = glow ? 'shadow-2xl shadow-bnb-accent/20' : '';
  const shimmerClasses = shimmer ? 'relative overflow-hidden' : '';

  return (
    <div
      className={cn(
        baseClasses,
        variantClasses[variant],
        hoverClasses,
        interactiveClasses,
        paddingClasses[padding],
        glowClasses,
        shimmerClasses,
        className
      )}
      role={role || 'article'}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-expanded={ariaExpanded}
      {...props}
    >
      {shimmer && (
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
      )}
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('px-6 pt-6 pb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className,
  ...props
}) => (
  <h3
    className={cn(
      'text-lg font-semibold text-bnb-cream leading-tight',
      className
    )}
    {...props}
  >
    {children}
  </h3>
);

export const CardDescription: React.FC<
  React.HTMLAttributes<HTMLParagraphElement>
> = ({ children, className, ...props }) => (
  <p
    className={cn('text-sm text-bnb-silver leading-relaxed mt-1', className)}
    {...props}
  >
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('px-6 pb-6', className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div
    className={cn(
      'px-6 pb-6 pt-4 border-t border-neutral-200',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

//
// 🏡 Property Card
//
export const PropertyCard: React.FC<{
  property: {
    id: string;
    title: string;
    description: string;
    price: number;
    currency?: string;
    image?: string;
    rating?: number;
    location?: string;
  };
  onClick?: () => void;
  className?: string;
}> = ({ property, onClick, className }) => {
  const isInteractive = !!onClick;

  return (
    <Card
      variant="default"
      hover
      interactive={isInteractive}
      onClick={onClick}
      className={cn('overflow-hidden', className)}
      role={isInteractive ? 'button' : 'article'}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={`View ${property.title}`}
      onKeyDown={(e) => {
        if (!isInteractive) return;
        if (e.key === 'Enter' || e.key === ' ') onClick?.();
      }}
    >
      {property.image && (
        <div className="aspect-video w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={property.image}
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      )}

      <CardContent className="pt-4">
        <div className="flex justify-between items-start mb-2">
          <CardTitle>{property.title}</CardTitle>

          {property.rating !== undefined && (
            <div className="flex items-center gap-1">
              <span className="text-bnb-accent font-bold">★</span>
              <span className="text-bnb-silver text-sm">
                {property.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        <CardDescription>{property.description}</CardDescription>

        <div className="flex justify-between items-center mb-4">
          <div className="text-2xl font-bold text-bnb-cream">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: property.currency || 'USD',
              minimumFractionDigits: 0,
            }).format(property.price)}
            <span className="text-sm font-normal text-bnb-silver">
              /night
            </span>
          </div>
        </div>

        {property.location && (
          <div className="flex items-center gap-1 text-bnb-silver text-sm">
            <MapPin size={14} />
            <span>{property.location}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

//
// 🛠 Service Card
//
export const ServiceCard: React.FC<{
  service: {
    id: string;
    name: string;
    description: string;
    price: number;
    currency?: string;
    image?: string;
    rating?: number;
    provider?: string;
    isMobile?: boolean;
  };
  onClick?: () => void;
  className?: string;
}> = ({ service, onClick, className }) => {
  const isInteractive = !!onClick;

  return (
    <Card
      variant="default"
      hover
      interactive={isInteractive}
      onClick={onClick}
      className={cn('overflow-hidden', className)}
      role={isInteractive ? 'button' : 'article'}
      tabIndex={isInteractive ? 0 : undefined}
    >
      {service.image && (
        <div className="aspect-video w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={service.image}
            alt={service.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      )}

      <CardContent className="pt-4">
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-base">{service.name}</CardTitle>

          {service.rating !== undefined && (
            <div className="flex items-center gap-1 text-sm">
              <span className="text-bnb-accent">★</span>
              <span className="text-bnb-neutral-600">
                {service.rating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {service.provider && (
          <p className="text-sm text-bnb-silver mb-2">
            by {service.provider}
          </p>
        )}

        <CardDescription className="line-clamp-2">
          {service.description}
        </CardDescription>

        <div className="mt-4 flex justify-between items-center">
          <p className="text-lg font-bold text-bnb-accent">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: service.currency || 'USD',
              minimumFractionDigits: 0,
            }).format(service.price)}
          </p>

          {service.isMobile && (
            <span className="px-2 py-1 text-xs font-medium bg-bnb-accent/10 text-bnb-accent rounded-full">
              Mobile
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
