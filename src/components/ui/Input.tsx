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
  size?: 'sm' | 'md' | 'lg';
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
  textColor?: string;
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
  placeholder,
  value,
  onChange,
  textColor,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const errorId = `${generatedId}-error`;
  const successId = `${generatedId}-success`;
  const helperId = `${generatedId}-helper`;
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Variant styles for the wrapper (background, border, rounded)
  const variantStyles = {
    default: 'bg-bnb-glass/60 border border-bnb-silver/40',
    filled: 'bg-bnb-glass/70 border border-bnb-silver/40',
    outlined: 'bg-transparent border-2 border-bnb-silver/50',
    ghost: 'bg-transparent border-0 border-b border-bnb-silver/40',
  };

  // Focus styles per variant
  const focusStyles = isFocused ? 'border-bnb-accent ring-2 ring-bnb-accent/20 ring-offset-0' : '';
  const errorStyles = error ? 'border-red-500 ring-2 ring-red-500/20' : '';
  const successStyles = success ? 'border-green-500 ring-2 ring-green-500/20' : '';

  // Size: padding and text size applied to the INPUT element
  const inputSizes = {
    sm: 'py-2 text-sm',
    md: 'py-3 text-base',
    lg: 'py-4 text-lg',
  };

  // Rounded corners per size
  const roundedStyles = {
    sm: 'rounded-lg',
    md: 'rounded-xl',
    lg: 'rounded-2xl',
  };

  // Horizontal padding on input, accounting for icons
  const hasLeftIcon = !!LeftIcon;
  const hasRightContent = !!(RightIcon || (type === 'password' && showPasswordToggle) || error || success);

  const inputPaddingLeft = hasLeftIcon ? 'pl-10' : 'pl-4';
  const inputPaddingRight = hasRightContent ? 'pr-10' : 'pr-4';

  const resolvedType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className={cn('relative', className)}>
      {/* Label */}
      {label && (
        <label
          htmlFor={generatedId}
          className="block text-xs font-bold text-bnb-text-secondary uppercase tracking-[0.2em] mb-2 ml-1"
        >
          {label}
          {required && <span className="text-red-400 ml-1" aria-hidden="true">*</span>}
        </label>
      )}

      {/* Input wrapper — handles visual styling and icon positioning */}
      <div
        className={cn(
          'relative flex items-center w-full transition-all duration-200',
          variantStyles[variant],
          roundedStyles[size],
          focusStyles,
          errorStyles,
          successStyles,
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        {/* Left Icon */}
        {LeftIcon && (
          <div
            className={cn(
              'absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none transition-colors',
              isFocused ? 'text-bnb-accent' : 'text-bnb-text-muted'
            )}
            aria-hidden="true"
          >
            <LeftIcon size={18} />
          </div>
        )}

        {/* The actual input */}
        <input
          id={generatedId}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-describedby={
            [ariaDescribedBy, error && errorId, success && successId, helper && helperId]
              .filter(Boolean)
              .join(' ') || undefined
          }
          aria-invalid={ariaInvalid ?? (error ? true : undefined)}
          aria-required={ariaRequired ?? required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            // #region agent log
            fetch('http://127.0.0.1:7393/ingest/4dd6fa1e-477c-4eb9-9569-ff63dbe5b72c', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Debug-Session-Id': '6b68a9',
              },
              body: JSON.stringify({
                sessionId: '6b68a9',
                runId: 'initial',
                hypothesisId: 'H3',
                location: 'src/components/ui/Input.tsx:151',
                message: 'Input blur',
                data: { hasError: !!error, label },
                timestamp: Date.now(),
              }),
            }).catch(() => {});
            // #endregion agent log
          }}
          className={cn(
            'w-full bg-transparent outline-none relative z-30',
            textColor || 'text-bnb-cream',
            'placeholder:text-bnb-text-muted',
            inputSizes[size],
            inputPaddingLeft,
            inputPaddingRight,
            multiline && 'resize-none',
            disabled && 'cursor-not-allowed'
          )}
          {...props}
        />

        {/* Password toggle */}
        {type === 'password' && showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-bnb-text-muted hover:text-bnb-cream transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-controls={generatedId}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}

        {/* Right Icon (non-password) */}
        {RightIcon && type !== 'password' && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-bnb-silver/50" aria-hidden="true">
            <RightIcon size={18} />
          </div>
        )}

        {/* Error icon */}
        {error && !RightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-red-400" aria-hidden="true">
            <AlertCircle size={18} />
          </div>
        )}

        {/* Success icon */}
        {success && !error && !RightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-green-400" aria-hidden="true">
            <CheckCircle size={18} />
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p
          id={errorId}
          className="mt-1.5 text-xs font-medium text-red-400 ml-1 flex items-center gap-1"
          role="alert"
        >
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}

      {/* Success message */}
      {success && (
        <p
          id={successId}
          className="mt-1.5 text-xs font-medium text-green-400 ml-1 flex items-center gap-1"
        >
          <CheckCircle size={12} aria-hidden="true" />
          {success}
        </p>
      )}

      {/* Helper text */}
      {helper && !error && !success && (
        <p
          id={helperId}
          className="mt-1.5 text-xs text-bnb-silver/50 ml-1"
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
