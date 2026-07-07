'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, X, Check, Clock, Sun, Moon, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';

interface ModernDatePickerProps {
  checkIn: string;
  checkOut: string;
  onCheckInChange: (date: string) => void;
  onCheckOutChange: (date: string) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  hideTrigger?: boolean;
}

export function ModernDatePicker({ 
  checkIn, 
  checkOut, 
  onCheckInChange, 
  onCheckOutChange,
  isOpen = false,
  onOpenChange,
  className,
  hideTrigger = false
}: ModernDatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  // Generate calendar days
  const generateCalendarDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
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

  const isDateSelectable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  const isDateSelected = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return dateStr === checkIn || dateStr === checkOut;
  };

  const isDateInRange = (date: Date) => {
    if (!checkIn || !checkOut) return false;
    const dateStr = date.toISOString().split('T')[0];
    return dateStr > checkIn && dateStr < checkOut;
  };

  const isDateHovered = (date: Date) => {
    if (!hoveredDate || !checkIn || checkOut) return false;
    const dateStr = date.toISOString().split('T')[0];
    const hoveredStr = hoveredDate.toISOString().split('T')[0];
    return dateStr > checkIn && dateStr <= hoveredStr;
  };

  const handleDateClick = (date: Date) => {
    if (!isDateSelectable(date)) return;

    const dateStr = date.toISOString().split('T')[0];

    if (!checkIn || (checkIn && checkOut)) {
      // Start new selection
      onCheckInChange(dateStr);
      onCheckOutChange('');
    } else if (dateStr < checkIn) {
      // Selected date is before check-in, swap
      onCheckInChange(dateStr);
      onCheckOutChange(checkIn);
    } else {
      // Complete selection
      onCheckOutChange(dateStr);
    }
  };

  const handleDateHover = (date: Date) => {
    if (checkIn && !checkOut && isDateSelectable(date)) {
      setHoveredDate(date);
    }
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  const getNightsCount = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const quickDateRanges = [
    { label: 'Tonight', days: 0, icon: <Moon className="w-4 h-4" /> },
    { label: 'Tomorrow', days: 1, icon: <Sun className="w-4 h-4" /> },
    { label: 'This weekend', days: 2, icon: <Sparkles className="w-4 h-4" /> },
    { label: 'Next week', days: 7, icon: <Calendar className="w-4 h-4" /> },
    { label: 'In 2 weeks', days: 14, icon: <Calendar className="w-4 h-4" /> },
  ];

  const calendarDays = generateCalendarDays(currentMonth);
  const monthYear = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className={clsx('relative', className)}>
      {/* Trigger Button */}
      {!hideTrigger && (
        <Button
          variant="outline"
          onClick={() => onOpenChange?.(!isOpen)}
          className={clsx(
            'flex items-center gap-3 px-4 py-3 bg-bnb-glass/60 border-bnb-silver/30 hover:border-bnb-accent/40 transition-all duration-300',
            (checkIn || checkOut) && 'border-bnb-accent text-bnb-accent'
          )}
        >
          <Calendar className="w-5 h-5" />
          <div className="flex items-center gap-2">
            {checkIn ? (
              <span className="font-medium">{formatDisplayDate(checkIn)}</span>
            ) : (
              <span className="text-bnb-silver/60">Check-in</span>
            )}
            {checkIn && (
              <>
                <span className="text-bnb-silver/40">→</span>
                {checkOut ? (
                  <span className="font-medium">{formatDisplayDate(checkOut)}</span>
                ) : (
                  <span className="text-bnb-silver/60">Check-out</span>
                )}
              </>
            )}
          </div>
          {getNightsCount() > 0 && (
            <span className="px-2 py-1 bg-bnb-accent/10 text-bnb-accent text-xs rounded-full">
              {getNightsCount()} night{getNightsCount() !== 1 ? 's' : ''}
            </span>
          )}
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
              />
            )}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: hideTrigger ? -10 : 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: hideTrigger ? -10 : 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className={clsx(
                hideTrigger
                  ? 'bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-xl z-[201] p-6'
                  : 'fixed inset-x-4 top-20 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-auto bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-2xl z-[201] p-6'
              )}
              style={{ width: 'min(800px, 90vw)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-bnb-cream">Select Dates</h3>
                <button
                  onClick={() => onOpenChange?.(false)}
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-bnb-silver/60" />
                </button>
              </div>

              {/* Quick Date Ranges */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-bnb-accent" />
                  <span className="text-sm font-medium text-bnb-cream">Quick selections</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {quickDateRanges.map((range) => (
                    <button
                      key={range.label}
                      onClick={() => {
                        const today = new Date();
                        const checkInDate = new Date(today);
                        checkInDate.setDate(today.getDate() + range.days);
                        const checkOutDate = new Date(checkInDate);
                        checkOutDate.setDate(checkInDate.getDate() + 1);
                        
                        onCheckInChange(checkInDate.toISOString().split('T')[0]);
                        onCheckOutChange(checkOutDate.toISOString().split('T')[0]);
                      }}
                      className="flex flex-col items-center gap-2 p-3 bg-bnb-glass/60 border border-bnb-silver/30 rounded-lg hover:border-bnb-accent/40 transition-all"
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
                  onClick={() => {
                    const newMonth = new Date(currentMonth);
                    newMonth.setMonth(newMonth.getMonth() - 1);
                    setCurrentMonth(newMonth);
                  }}
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-bnb-silver/60" />
                </button>
                
                <h4 className="text-lg font-semibold text-bnb-cream">{monthYear}</h4>
                
                <button
                  onClick={() => {
                    const newMonth = new Date(currentMonth);
                    newMonth.setMonth(newMonth.getMonth() + 1);
                    setCurrentMonth(newMonth);
                  }}
                  className="p-2 hover:bg-bnb-glass/60 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-bnb-silver/60" />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 mb-6">
                {/* Weekday headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-bnb-silver/60 py-2">
                    {day}
                  </div>
                ))}
                
                {/* Calendar days */}
                {calendarDays.map((date, index) => {
                  const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
                  const isSelectable = isDateSelectable(date);
                  const isSelected = isDateSelected(date);
                  const isInRange = isDateInRange(date);
                  const isHovered = isDateHovered(date);
                  const isToday = date.toDateString() === new Date().toDateString();
                  
                  return (
                    <button
                      key={index}
                      onClick={() => handleDateClick(date)}
                      onMouseEnter={() => handleDateHover(date)}
                      onMouseLeave={() => setHoveredDate(null)}
                      disabled={!isSelectable}
                      className={clsx(
                        'relative h-10 w-10 rounded-lg flex items-center justify-center text-sm font-medium transition-all duration-200',
                        !isCurrentMonth && 'opacity-30',
                        !isSelectable && 'cursor-not-allowed opacity-20',
                        isToday && 'ring-2 ring-bnb-accent',
                        isSelected && 'bg-bnb-accent text-white shadow-lg',
                        isInRange && 'bg-bnb-accent/20 text-bnb-cream',
                        isHovered && 'bg-bnb-accent/10 text-bnb-cream',
                        !isSelected && !isInRange && !isHovered && isSelectable && 'hover:bg-bnb-glass/60 text-bnb-cream'
                      )}
                    >
                      {date.getDate()}
                      {isSelected && (
                        <Check className="absolute inset-0 w-3 h-3 m-auto text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selection Summary */}
              {(checkIn || checkOut) && (
                <div className="p-4 bg-bnb-accent/5 border border-bnb-accent/20 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-xs text-bnb-silver/60">Check-in</span>
                        <p className="text-sm font-medium text-bnb-cream">
                          {checkIn ? formatDisplayDate(checkIn) : 'Not selected'}
                        </p>
                      </div>
                      <div className="text-bnb-silver/40">→</div>
                      <div>
                        <span className="text-xs text-bnb-silver/60">Check-out</span>
                        <p className="text-sm font-medium text-bnb-cream">
                          {checkOut ? formatDisplayDate(checkOut) : 'Not selected'}
                        </p>
                      </div>
                    </div>
                    {getNightsCount() > 0 && (
                      <div className="text-right">
                        <span className="text-xs text-bnb-silver/60">Duration</span>
                        <p className="text-sm font-medium text-bnb-accent">
                          {getNightsCount()} night{getNightsCount() !== 1 ? 's' : ''}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-bnb-silver/10">
                <Button
                  variant="ghost"
                  onClick={() => {
                    onCheckInChange('');
                    onCheckOutChange('');
                  }}
                >
                  Clear dates
                </Button>
                <Button
                  onClick={() => onOpenChange?.(false)}
                  className="bg-bnb-accent hover:bg-bnb-accent/90"
                  disabled={!checkIn || !checkOut}
                >
                  Apply dates
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
