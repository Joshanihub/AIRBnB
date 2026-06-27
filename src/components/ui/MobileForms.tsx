'use client';

import { useState, forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, X, ChevronDown, Check, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

// Mobile Input Component
interface MobileInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
}

export const MobileInput = forwardRef<HTMLInputElement, MobileInputProps>(
  ({ label, error, icon, rightElement, clearable, onClear, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
      <div className="mobile-input-group">
        {label && <label className="mobile-label">{label}</label>}
        <div
          className={clsx(
            'relative flex items-center',
            error && 'has-error'
          )}
        >
          {icon && (
            <div className="absolute left-4 text-bnb-silver/50">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={clsx(
              'mobile-input',
              icon && 'pl-12',
              (rightElement || clearable) && 'pr-12',
              error && 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20',
              className
            )}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            {...props}
          />
          {clearable && props.value && (
            <button
              type="button"
              onClick={onClear}
              className="absolute right-4 p-1 text-bnb-silver/40 hover:text-bnb-cream transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {rightElement && !clearable && (
            <div className="absolute right-4">{rightElement}</div>
          )}
        </div>
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mobile-input-error flex items-center gap-1"
            >
              <AlertCircle className="w-3 h-3" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

MobileInput.displayName = 'MobileInput';

// Mobile Password Input
interface MobilePasswordInputProps extends Omit<MobileInputProps, 'type' | 'rightElement'> {}

export const MobilePasswordInput = forwardRef<HTMLInputElement, MobilePasswordInputProps>(
  ({ ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <MobileInput
        ref={ref}
        type={showPassword ? 'text' : 'password'}
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="p-1 text-bnb-silver/40 hover:text-bnb-cream transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        }
        {...props}
      />
    );
  }
);

MobilePasswordInput.displayName = 'MobilePasswordInput';

// Mobile Textarea
interface MobileTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  maxLength?: number;
}

export const MobileTextarea = forwardRef<HTMLTextAreaElement, MobileTextareaProps>(
  ({ label, error, maxLength, className, ...props }, ref) => {
    const [length, setLength] = useState(0);

    return (
      <div className="mobile-input-group">
        {label && <label className="mobile-label">{label}</label>}
        <textarea
          ref={ref}
          className={clsx(
            'mobile-textarea',
            error && 'border-red-500/50 focus:border-red-500',
            className
          )}
          maxLength={maxLength}
          onChange={(e) => {
            setLength(e.target.value.length);
            props.onChange?.(e);
          }}
          {...props}
        />
        <div className="flex justify-between items-center mt-1">
          {error && <span className="mobile-input-error">{error}</span>}
          {maxLength && (
            <span className="text-xs text-bnb-silver/40 ml-auto">
              {length}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }
);

MobileTextarea.displayName = 'MobileTextarea';

// Mobile Select
interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface MobileSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  onChange?: (value: string) => void;
}

export const MobileSelect = forwardRef<HTMLSelectElement, MobileSelectProps>(
  ({ label, error, options, placeholder, onChange, className, ...props }, ref) => {
    return (
      <div className="mobile-input-group">
        {label && <label className="mobile-label">{label}</label>}
        <div className="relative">
          <select
            ref={ref}
            className={clsx(
              'mobile-select',
              error && 'border-red-500/50 focus:border-red-500',
              className
            )}
            onChange={(e) => onChange?.(e.target.value)}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option 
                key={option.value} 
                value={option.value}
                disabled={option.disabled}
                className="bg-bnb-dark text-bnb-cream"
              >
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40 pointer-events-none" />
        </div>
        {error && <span className="mobile-input-error">{error}</span>}
      </div>
    );
  }
);

MobileSelect.displayName = 'MobileSelect';

// Mobile Checkbox
interface MobileCheckboxProps {
  label: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}

export function MobileCheckbox({ label, checked, onChange, disabled }: MobileCheckboxProps) {
  return (
    <label className={clsx(
      'flex items-center gap-3 py-2 cursor-pointer',
      disabled && 'opacity-50 cursor-not-allowed'
    )}>
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
          className="sr-only"
        />
        <div
          className={clsx(
            'w-6 h-6 rounded-lg border-2 transition-all duration-200 flex items-center justify-center',
            checked
              ? 'bg-bnb-accent border-bnb-accent'
              : 'border-bnb-silver/30 bg-transparent'
          )}
        >
          <AnimatePresence>
            {checked && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Check className="w-4 h-4 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <span className="text-sm text-bnb-cream">{label}</span>
    </label>
  );
}

// Mobile Radio Group
interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

interface MobileRadioGroupProps {
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  name: string;
}

export function MobileRadioGroup({ options, value, onChange, name }: MobileRadioGroupProps) {
  return (
    <div className="space-y-2">
      {options.map((option) => (
        <label
          key={option.value}
          className={clsx(
            'flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200',
            value === option.value
              ? 'border-bnb-accent bg-bnb-accent/5'
              : 'border-bnb-silver/20 hover:border-bnb-silver/30'
          )}
        >
          <div className="relative mt-0.5">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange?.(e.target.value)}
              className="sr-only"
            />
            <div
              className={clsx(
                'w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center',
                value === option.value
                  ? 'border-bnb-accent'
                  : 'border-bnb-silver/30'
              )}
            >
              <AnimatePresence>
                {value === option.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="w-2.5 h-2.5 rounded-full bg-bnb-accent"
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-bnb-cream">{option.label}</p>
            {option.description && (
              <p className="text-xs text-bnb-silver/60 mt-0.5">{option.description}</p>
            )}
          </div>
        </label>
      ))}
    </div>
  );
}

// Mobile Stepper (for quantity selection)
interface MobileStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export function MobileStepper({ value, onChange, min = 0, max = 100, label }: MobileStepperProps) {
  return (
    <div className="flex items-center justify-between">
      {label && <span className="text-sm text-bnb-cream">{label}</span>}
      <div className="flex items-center gap-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
        >
          <span className="text-xl font-light">−</span>
        </motion.button>
        <span className="w-8 text-center font-bold text-bnb-cream text-lg">{value}</span>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
        >
          <span className="text-xl font-light">+</span>
        </motion.button>
      </div>
    </div>
  );
}

// Mobile Switch/Toggle
interface MobileSwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export function MobileSwitch({ checked, onChange, label, description }: MobileSwitchProps) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <div>
        {label && <p className="text-sm font-medium text-bnb-cream">{label}</p>}
        {description && <p className="text-xs text-bnb-silver/60">{description}</p>}
      </div>
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="sr-only"
        />
        <div
          className={clsx(
            'w-12 h-7 rounded-full transition-colors duration-200',
            checked ? 'bg-bnb-accent' : 'bg-bnb-silver/30'
          )}
        >
          <motion.div
            animate={{ x: checked ? 22 : 2 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm"
          />
        </div>
      </div>
    </label>
  );
}

// Mobile OTP Input
interface MobileOTPInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
}

export function MobileOTPInput({ length = 6, value, onChange }: MobileOTPInputProps) {
  const handleChange = (index: number, digit: string) => {
    if (digit.length > 1) return;
    
    const newValue = value.split('');
    newValue[index] = digit;
    onChange(newValue.join(''));
  };

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[index] || ''}
          onChange={(e) => handleChange(index, e.target.value)}
          className="w-12 h-14 text-center text-xl font-bold rounded-xl bg-bnb-glass/30 border border-bnb-silver/20 text-bnb-cream focus:border-bnb-accent focus:ring-2 focus:ring-bnb-accent/20 outline-none"
        />
      ))}
    </div>
  );
}

// Mobile Form Actions
interface MobileFormActionsProps {
  primaryAction?: {
    label: string;
    onClick: () => void;
    loading?: boolean;
    disabled?: boolean;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function MobileFormActions({ primaryAction, secondaryAction }: MobileFormActionsProps) {
  return (
    <div className="flex flex-col gap-3 pt-4">
      {primaryAction && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={primaryAction.onClick}
          disabled={primaryAction.disabled || primaryAction.loading}
          className="w-full py-4 bg-bnb-accent text-white font-bold rounded-xl disabled:opacity-50"
        >
          {primaryAction.loading ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              Processing...
            </span>
          ) : (
            primaryAction.label
          )}
        </motion.button>
      )}
      {secondaryAction && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={secondaryAction.onClick}
          className="w-full py-4 text-bnb-silver/60 hover:text-bnb-cream font-medium transition-colors"
        >
          {secondaryAction.label}
        </motion.button>
      )}
    </div>
  );
}
