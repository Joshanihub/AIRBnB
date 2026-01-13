import React, { useId } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LucideIcon } from 'lucide-react';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  multiline?: boolean;
}

export const Input = ({
  className,
  label,
  error,
  icon: Icon,
  multiline,
  id: providedId,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;

  const inputClasses = cn(
    'bnb-input w-full transition-all duration-300',
    Icon ? 'pl-12' : 'pl-5',
    error ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : '',
    className
  );

  return (
    <div className="w-full space-y-2">
      {label && (
        <label 
          htmlFor={id} 
          className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-bnb-accent/50 group-focus-within:text-bnb-accent transition-colors">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}
        
        {multiline ? (
          <textarea
            id={id}
            rows={4}
            className={cn(inputClasses, 'resize-none py-4')}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            id={id}
            className={inputClasses}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
      </div>
      {error && (
        <p 
          id={errorId} 
          className="mt-1.5 text-[11px] font-bold text-red-400 ml-1 flex items-center gap-1.5"
          role="alert"
        >
          <span className="w-1 h-1 bg-red-400 rounded-full" />
          {error}
        </p>
      )}
    </div>
  );
};
