'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, X, Check, Clock, Sun, Moon, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';

interface SingleDatePickerProps {
  date: string;
  onChange: (date: string) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  hideTrigger?: boolean;
}

export function SingleDatePicker({ 
  date, 
  onChange,
  isOpen = false,
  onOpenChange,
  className,
  hideTrigger = false
}: SingleDatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Generate calendar days
  const generateCalendarDays = (monthDate: Date) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: Date[] = [];
    const current = new Date(startDate);

    while (current <= lastDay || current.getDay() !== 0) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const isDateSelectable = (d: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d >= today;
  };

  const isDateSelected = (d: Date) => {
    const dateStr = d.toISOString().split('T')[0];
    return dateStr === date;
  };

  const handleDateClick = (d: Date) => {
    if (!isDateSelectable(d)) return;
    const dateStr = d.toISOString().split('T')[0];
    onChange(dateStr);
    if (onOpenChange) onOpenChange(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  const quickDateRanges = [
    { label: 'Tonight', days: 0, icon: <Moon className="w-4 h-4" /> },
    { label: 'Tomorrow', days: 1, icon: <Sun className="w-4 h-4" /> },
    { label: 'This weekend', days: 2, icon: <Sparkles className="w-4 h-4" /> },
    { label: 'Next week', days: 7, icon: <Calendar className="w-4 h-4" /> },
    { label: 'In 2 weeks', days: 14, icon: <Calendar className="w-4 h-4" /> },
  ];

  const handlePrevMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setCurrentMonth(newMonth);
  };

  const handleNextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setCurrentMonth(newMonth);
  };

  // Basic focus trap
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onOpenChange?.(false);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  const calendarDays = generateCalendarDays(currentMonth);
  const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className={clsx('relative', className)}>
      {/* Trigger Button */}
      {!hideTrigger && (
        <Button
          variant="outline"
          onClick={() => onOpenChange?.(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={date ? `Selected date ${formatDisplayDate(date)}. Click to change.` : "Open date picker"}
          className={clsx(
            'flex items-center gap-3 px-4 py-3 bg-bnb-glass/60 border-bnb-silver/30 hover:border-bnb-accent/40 transition-all duration-300',
            date && 'border-bnb-accent text-bnb-accent'
          )}
        >
          <Calendar className="w-5 h-5" aria-hidden="true" />
          <div className="flex items-center gap-2">
            {date ? (
              <span className="font-medium">{formatDisplayDate(date)}</span>
            ) : (
              <span className="text-bnb-silver/60">Select date</span>
            )}
          </div>
        </Button>
      )}

      {/* DatePicker Modal/Popover */}
      <AnimatePresence>
        {isOpen && (
          <>
            {!hideTrigger && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => onOpenChange?.(false)}
                className="fixed inset-0 bg-black/60 z-[200]" 
                aria-hidden="true"
              />
            )}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: hideTrigger ? -10 : 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: hideTrigger ? -10 : 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              role="dialog"
              aria-modal="true"
              aria-label="Date Picker"
              className={clsx(
                hideTrigger
                  ? 'bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-xl z-[201] p-6'
                  : 'fixed inset-x-4 top-20 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-auto bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-2xl z-[201] p-6 focus:outline-none'
              )}
              style={{ width: 'min(800px, 90vw)' }}
              tabIndex={-1}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-bnb-cream">Select Date</h3>
                <button
                  onClick={() => onOpenChange?.(false)}
                  aria-label="Close date picker"
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors focus:ring-2 focus:ring-bnb-accent"
                >
                  <X className="w-5 h-5 text-bnb-silver/60" aria-hidden="true" />
                </button>
              </div>

              {/* Quick Date Ranges */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-bnb-accent" aria-hidden="true" />
                  <span className="text-sm font-medium text-bnb-cream" id="quick-selections-label">Quick selections</span>
                </div>
                <div className="grid grid-cols-5 gap-2" role="group" aria-labelledby="quick-selections-label">
                  {quickDateRanges.map((range) => (
                    <button
                      key={range.label}
                      onClick={() => {
                        const today = new Date();
                        const d = new Date(today);
                        d.setDate(today.getDate() + range.days);
                        onChange(d.toISOString().split('T')[0]);
                        if (onOpenChange) onOpenChange(false);
                      }}
                      className="flex flex-col items-center gap-2 p-3 bg-bnb-glass/60 border border-bnb-silver/30 rounded-lg hover:border-bnb-accent/40 transition-all focus:ring-2 focus:ring-bnb-accent"
                      aria-label={`Select ${range.label}`}
                    >
                      {range.icon}
                      <span className="text-xs text-bnb-cream">{range.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Calendar Navigation */}
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors focus:ring-2 focus:ring-bnb-accent"
                >
                  <ChevronLeft className="w-5 h-5 text-bnb-silver/60" aria-hidden="true" />
                </button>
                
                <h4 className="text-lg font-semibold text-bnb-cream" aria-live="polite">
                  {monthYear}
                </h4>
                
                <button
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors focus:ring-2 focus:ring-bnb-accent"
                >
                  <ChevronRight className="w-5 h-5 text-bnb-silver/60" aria-hidden="true" />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 mb-6" role="grid" aria-label="Calendar dates">
                {/* Weekday headers */}
                <div role="row" className="contents">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} role="columnheader" className="text-center text-xs font-medium text-bnb-silver/60 py-2" aria-label={day}>
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* Calendar days */}
                <div role="row" className="contents">
                  {calendarDays.map((d, index) => {
                    const isCurrentMonth = d.getMonth() === currentMonth.getMonth();
                    const isSelectable = isDateSelectable(d);
                    const isSelected = isDateSelected(d);
                    const isToday = d.toDateString() === new Date().toDateString();
                    
                    return (
                      <button
                        key={index}
                        role="gridcell"
                        onClick={() => handleDateClick(d)}
                        disabled={!isSelectable}
                        aria-disabled={!isSelectable}
                        aria-selected={isSelected}
                        aria-label={d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        className={clsx(
                          'relative h-10 w-10 mx-auto rounded-lg flex items-center justify-center text-sm font-medium transition-all duration-200 focus:ring-2 focus:ring-bnb-accent',
                          !isCurrentMonth && 'opacity-30',
                          !isSelectable && 'cursor-not-allowed opacity-20',
                          isToday && 'ring-2 ring-bnb-accent',
                          isSelected && 'bg-bnb-accent text-white shadow-lg',
                          !isSelected && isSelectable && 'hover:bg-bnb-glass/60 text-bnb-cream'
                        )}
                      >
                        <span aria-hidden="true">{d.getDate()}</span>
                        {isSelected && (
                          <Check className="absolute inset-0 w-3 h-3 m-auto text-white" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-bnb-silver/10">
                <Button
                  variant="ghost"
                  onClick={() => onChange('')}
                  aria-label="Clear selected date"
                >
                  Clear date
                </Button>
                <Button
                  onClick={() => onOpenChange?.(false)}
                  className="bg-bnb-accent hover:bg-bnb-accent/90"
                  disabled={!date}
                  aria-label="Apply selected date and close"
                >
                  Apply date
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
