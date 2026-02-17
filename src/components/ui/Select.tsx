import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from './Input';

interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  group?: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  label?: string;
  helper?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  multiple?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  className?: string;
  emptyMessage?: string;
  searchPlaceholder?: string;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  label,
  helper,
  error,
  required = false,
  disabled = false,
  searchable = false,
  clearable = false,
  multiple = false,
  size = 'md',
  variant = 'default',
  className,
  emptyMessage = 'No options available',
  searchPlaceholder = 'Search options...',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedValues = useMemo(() => 
    Array.isArray(value) ? value : value ? [value] : [], [value]
  );
  const isMulti = multiple;

  // Group options by group property
  const groupedOptions = options.reduce((acc, option) => {
    const group = option.group || 'default';
    if (!acc[group]) acc[group] = [];
    acc[group].push(option);
    return acc;
  }, {} as Record<string, SelectOption[]>);

  // Filter options based on search
  const filteredOptions = options.filter(option => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      option.label.toLowerCase().includes(query) ||
      option.description?.toLowerCase().includes(query)
    );
  });

  // Get display text for selected values
  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder;
    
    const selectedOptions = options.filter(option => 
      selectedValues.includes(option.value)
    );
    
    if (isMulti) {
      if (selectedOptions.length === 1) return selectedOptions[0].label;
      return `${selectedOptions.length} selected`;
    }
    
    return selectedOptions[0]?.label || placeholder;
  };

  // Handle option selection
  const handleSelectOption = useCallback((optionValue: string) => {
    const option = options.find(opt => opt.value === optionValue);
    if (disabled || option?.disabled) return;

    if (isMulti) {
      const newValues = selectedValues.includes(optionValue)
        ? selectedValues.filter(v => v !== optionValue)
        : [...selectedValues, optionValue];
      
      onChange?.(newValues);
    } else {
      onChange?.(optionValue);
      setIsOpen(false);
    }
  }, [options, disabled, isMulti, selectedValues, onChange]);

  // Handle clear
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMulti) {
      onChange?.([]);
    } else {
      onChange?.('');
    }
  };

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setHighlightedIndex(prev => 
            prev < filteredOptions.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
          break;
        case 'Enter':
          event.preventDefault();
          if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
            handleSelectOption(filteredOptions[highlightedIndex].value);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, highlightedIndex, filteredOptions, handleSelectOption]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const variantClasses = {
    default: 'bg-white border border-neutral-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
    filled: 'bg-neutral-100 border-0 focus:bg-neutral-50 focus:ring-2 focus:ring-primary-500/20',
    outlined: 'bg-transparent border-2 border-neutral-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider ml-1 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div ref={dropdownRef} className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            'w-full flex items-center justify-between px-4 py-3 text-left transition-colors',
            variantClasses[variant],
            sizeClasses[size],
            'rounded-xl focus:outline-none',
            disabled && 'opacity-50 cursor-not-allowed',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
            className
          )}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <span className={cn(
            'truncate flex-1',
            selectedValues.length === 0 && 'text-neutral-500'
          )}>
            {getDisplayText()}
          </span>
          
          <div className="flex items-center gap-2">
            {clearable && selectedValues.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            
            <ChevronDown 
              className={cn(
                'w-4 h-4 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </div>
        </button>

        {/* Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={cn(
                'absolute z-50 w-full mt-2 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden',
                'max-h-60 overflow-y-auto'
              )}
            >
              {/* Search */}
              {searchable && (
                <div className="p-3 border-b border-neutral-200">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500"
                    />
                  </div>
                </div>
              )}

              {/* Options */}
              <div role="listbox">
                {filteredOptions.length === 0 ? (
                  <div className="p-4 text-center text-neutral-500 text-sm">
                    {emptyMessage}
                  </div>
                ) : (
                  Object.entries(groupedOptions).map(([group, groupOptions]) => {
                    const filteredGroupOptions = groupOptions.filter(option =>
                      filteredOptions.includes(option)
                    );
                    
                    if (filteredGroupOptions.length === 0) return null;
                    
                    return (
                      <div key={group}>
                        {group !== 'default' && (
                          <div className="px-4 py-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider bg-neutral-50">
                            {group}
                          </div>
                        )}
                        
                        {filteredGroupOptions.map((option, index) => {
                          const isSelected = selectedValues.includes(option.value);
                          const isHighlighted = highlightedIndex === filteredOptions.indexOf(option);
                          
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => handleSelectOption(option.value)}
                              disabled={option.disabled}
                              className={cn(
                                'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                                'hover:bg-neutral-50 focus:outline-none focus:bg-neutral-50',
                                isSelected && 'bg-primary-50 text-primary-700',
                                isHighlighted && 'bg-neutral-50',
                                option.disabled && 'opacity-50 cursor-not-allowed'
                              )}
                              role="option"
                              aria-selected={isSelected}
                            >
                              {option.icon && (
                                <span className="flex-shrink-0 w-5 h-5">
                                  {option.icon}
                                </span>
                              )}
                              
                              <div className="flex-1 min-w-0">
                                <div className="font-medium truncate">{option.label}</div>
                                {option.description && (
                                  <div className="text-sm text-neutral-500 truncate">
                                    {option.description}
                                  </div>
                                )}
                              </div>
                              
                              {isSelected && (
                                <Check className="w-4 h-4 text-primary-600 flex-shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {helper && !error && (
        <p className="mt-1.5 text-xs text-neutral-500 ml-1">
          {helper}
        </p>
      )}
      
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 ml-1 flex items-center gap-1.5">
          <span className="w-1 h-1 bg-red-500 rounded-full" />
          {error}
        </p>
      )}
    </div>
  );
};
