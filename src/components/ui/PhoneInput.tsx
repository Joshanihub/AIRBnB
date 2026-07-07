import React from 'react';
import { cn } from '@/lib/utils';

export interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
  hint?: string;
}

/**
 * Phone input specialized for Kenyan formats.
 */
export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-brand-secondary mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="flex">
          <div className="flex items-center justify-center px-3 border border-r-0 border-neutral-300 rounded-l-md bg-neutral-50 text-neutral-500 text-sm font-medium">
            +254
          </div>
          <input
            id={inputId}
            type="tel"
            ref={ref}
            className={cn(
              'flex h-11 w-full rounded-r-md border border-neutral-300 bg-surface-primary px-3 py-2 text-sm ring-offset-surface-primary placeholder:text-neutral-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
              error && 'border-error focus-visible:ring-error',
              className
            )}
            placeholder="712 345 678"
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-error">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-sm text-neutral-500">{hint}</p>
        )}
      </div>
    );
  }
);
PhoneInput.displayName = 'PhoneInput';
