import React, { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon, Eye, EyeOff, AlertCircle, CheckCircle, Search } from 'lucide-react';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  placeholder?: string;
  error?: string;
  success?: string;
  helper?: string;
  variant?: 'default' | 'filled' | 'outlined' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | number;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  required?: boolean;
  disabled?: boolean;
  type?: React.InputHTMLAttributes<HTMLInputElement>['type'];
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
  showPasswordToggle?: boolean;
  multiline?: boolean;
}

export const Input: React.FC<InputProps> = ({
  className,
  label,
  error,
  success,
  helper,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  multiline = false,
  showPasswordToggle = false,
  variant = 'default',
  size = 'md',
  required,
  disabled,
  type = 'text',
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const errorId = `${generatedId}-error`;
  const successId = `${generatedId}-success`;
  const helperId = `${generatedId}-helper`;
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const baseStyles = 'w-full transition-all duration-200 motion-safe:transition-all motion-reduce:transition-none';
  
  const variants = {
    default: 'bg-neutral-50 border border-neutral-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-offset-2',
    filled: 'bg-neutral-100 border-neutral-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-offset-2',
    outlined: 'bg-transparent border-2 border-neutral-300 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-offset-2',
    ghost: 'bg-transparent border-0 focus:bg-neutral-50 focus:ring-2 focus:ring-offset-2',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm rounded-lg',
    md: 'px-4 py-3 text-base rounded-xl',
    lg: 'px-6 py-4 text-lg rounded-2xl',
  };

  const stateStyles = {
    default: 'border-neutral-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-offset-2 text-neutral-900 placeholder-neutral-400',
    error: 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-offset-2 text-red-900 placeholder-red-400',
    success: 'border-green-500 focus:border-green-500 focus:ring-2 focus:ring-offset-2 text-green-900',
  };

  const iconStyles = 'absolute left-3 top-1/2 text-neutral-400 transition-colors';
  const passwordToggleStyles = 'absolute right-3 top-1/2 text-neutral-400 transition-colors cursor-pointer';

  return (
    <div className={cn('relative', className)}>
      {label && (
        <label 
          htmlFor={generatedId}
          className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-2 ml-1"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className={cn(baseStyles, variants[variant], sizes[size], stateStyles[error ? 'error' : success ? 'success' : 'default'])}>
        {LeftIcon && (
          <div className={iconStyles}>
            <LeftIcon 
              size={sizes[size]}
              className="text-neutral-400"
              aria-hidden="true"
            />
          </div>
        )}
        
        <input
          id={generatedId}
          type={type}
          value={props.value}
          onChange={props.onChange}
          onBlur={() => setIsFocused(false)}
          onFocus={() => setIsFocused(true)}
          placeholder={props.placeholder}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          className={cn(
            'w-full',
            multiline ? 'resize-none' : '',
            isFocused && 'ring-2 ring-bnb-accent/50 ring-offset-bnb-dark'
          )}
          {...props}
        />
        
        {type === 'password' && showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={passwordToggleStyles}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-controls={generatedId}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4 text-neutral-400" />
            ) : (
              <Eye className="w-4 h-4 text-neutral-400" />
            )}
          </button>
        )}

        {RightIcon && type !== 'password' && !multiline && (
          <div className={cn(iconStyles, 'right-4')}>
            <RightIcon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}

        {error && (
          <div className={cn(iconStyles, 'right-4 text-red-500')}>
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          </div>
        )}

        {success && (
          <div className={cn(iconStyles, 'right-4 text-green-500')}>
            <CheckCircle className="w-5 h-5" aria-hidden="true" />
          </div>
        )}
      </div>
      
      {error && (
        <p 
          id={errorId} 
          className="mt-1.5 text-xs font-medium text-red-600 ml-1 flex items-center gap-1.5"
          role="alert"
        >
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          {error}
        </p>
      )}
      
      {success && (
        <p 
          id={successId} 
          className="mt-1.5 text-xs font-medium text-green-600 ml-1 flex items-center gap-1.5"
        >
          <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
          {success}
        </p>
      )}
      
      {helper && !error && !success && (
        <p 
          id={helperId} 
          className="mt-1.5 text-xs text-neutral-500 ml-1"
        >
          {helper}
        </p>
      )}
    </div>
  );
};

// Search input component
export const SearchInput = (props: Omit<InputProps, 'leftIcon'>) => (
  <Input {...props} leftIcon={Search} />
);

// Email input component
export const EmailInput = (props: Omit<InputProps, 'type'>) => (
  <Input {...props} type="email" />
);

// Password input component
export const PasswordInput = (props: Omit<InputProps, 'showPasswordToggle' | 'type'>) => (
  <Input {...props} type="password" showPasswordToggle={true} />
);

// Number input component
export const NumberInput = (props: Omit<InputProps, 'type'>) => (
  <Input {...props} type="number" />
);

// Phone input component
export const PhoneInput = (props: Omit<InputProps, 'type'>) => (
  <Input {...props} type="tel" />
);

// URL input component
export const UrlInput = (props: Omit<InputProps, 'type'>) => (
  <Input {...props} type="url" />
);
