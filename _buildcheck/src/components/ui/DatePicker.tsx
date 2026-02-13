'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

interface DatePickerProps {
  selectedDate?: Date;
  onDateSelect: (date: Date) => void;
  bookedDates?: string[];
  minDate?: Date;
  className?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  selectedDate,
  onDateSelect,
  bookedDates = [],
  minDate = new Date(),
  className
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const isDateBooked = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return bookedDates.includes(dateStr);
  };

  const isDateDisabled = (date: Date) => {
    return date < minDate || isDateBooked(date);
  };

  const isDateSelected = (date: Date) => {
    return selectedDate && date.toDateString() === selectedDate.toDateString();
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDateClick = (date: Date) => {
    if (!isDateDisabled(date)) {
      onDateSelect(date);
    }
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <div className={clsx("glass-panel border-white/10 rounded-[24px] p-6 shadow-2xl bg-bnb-dark/60 backdrop-blur-3xl", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handlePrevMonth}
          className="p-2 hover:bg-white/5 rounded-xl transition-all text-bnb-silver hover:text-bnb-cream"
        >
          <ChevronLeft size={20} />
        </button>
        <h3 className="text-xl font-bold text-bnb-cream">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <button
          onClick={handleNextMonth}
          className="p-2 hover:bg-white/5 rounded-xl transition-all text-bnb-silver hover:text-bnb-cream"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-xs font-bold text-bnb-silver/40 uppercase tracking-widest py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, index) => (
          <div key={index} className="aspect-square">
            {date ? (
              <button
                onClick={() => handleDateClick(date)}
                disabled={isDateDisabled(date)}
                className={clsx(
                  "w-full h-full flex items-center justify-center text-sm font-bold rounded-xl transition-all",
                  {
                    "text-bnb-silver/20 cursor-not-allowed": isDateDisabled(date) && !isDateBooked(date),
                    "bg-red-500/20 text-red-400 cursor-not-allowed border border-red-500/30": isDateBooked(date),
                    "bg-bnb-accent text-bnb-cream hover:bg-bnb-accent/80": isDateSelected(date) && !isDateDisabled(date),
                    "hover:bg-white/5 text-bnb-cream": !isDateDisabled(date) && !isDateSelected(date),
                    "text-bnb-silver/60": !isDateDisabled(date) && !isDateSelected(date)
                  }
                )}
              >
                {date.getDate()}
              </button>
            ) : (
              <div className="w-full h-full" />
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-6 flex items-center justify-center gap-6 text-xs text-bnb-silver/40">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500/20 border border-red-500/30 rounded-md"></div>
          <span className="font-medium">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-bnb-accent rounded-md"></div>
          <span className="font-medium">Selected</span>
        </div>
      </div>
    </div>
  );
};
