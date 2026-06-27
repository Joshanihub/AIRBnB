import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
  showText?: boolean;
  reviewsCount?: number;
}

export function Rating({
  rating,
  maxRating = 5,
  size = 'sm',
  readonly = true,
  onChange,
  className,
  showText = false,
  reviewsCount,
}: RatingProps) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-8 h-8',
  };

  const handleMouseEnter = (index: number) => {
    if (!readonly) setHoverRating(index);
  };

  const handleMouseLeave = () => {
    if (!readonly) setHoverRating(0);
  };

  const handleClick = (index: number) => {
    if (!readonly && onChange) onChange(index);
  };

  const currentRating = hoverRating || rating;

  return (
    <div className={cn('flex items-center space-x-1', className)}>
      <div className="flex">
        {Array.from({ length: maxRating }).map((_, i) => {
          const index = i + 1;
          const isFilled = index <= currentRating;
          return (
            <Star
              key={i}
              className={cn(
                sizeClasses[size],
                'transition-colors',
                isFilled ? 'fill-brand-accent text-brand-accent' : 'fill-neutral-200 text-neutral-200',
                !readonly && 'cursor-pointer hover:scale-110 transition-transform'
              )}
              onMouseEnter={() => handleMouseEnter(index)}
              onMouseLeave={handleMouseLeave}
              onClick={() => handleClick(index)}
            />
          );
        })}
      </div>
      
      {showText && (
        <span className="text-sm font-medium text-neutral-900 ml-2">
          {rating.toFixed(2)}
          {reviewsCount !== undefined && (
            <span className="text-neutral-500 font-normal ml-1">
              ({reviewsCount} reviews)
            </span>
          )}
        </span>
      )}
    </div>
  );
}
