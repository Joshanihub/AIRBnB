'use client';

import { clsx } from 'clsx';
import { useTranslation } from '@/hooks/useTranslation';

interface GuestSelectProps {
  guests: number;
  onChange: (guests: number) => void;
  className?: string;
}

export function GuestSelect({ guests, onChange, className }: GuestSelectProps) {
  const { t } = useTranslation();

  const handleDecrement = () => {
    if (guests > 1) {
      onChange(guests - 1);
    }
  };

  const handleIncrement = () => {
    if (guests < 16) {
      onChange(guests + 1);
    }
  };

  return (
    <div className={clsx("flex items-center justify-between p-4 bg-surface-primary rounded-2xl shadow-lg border border-border-default min-w-[280px]", className)}>
      <div className="flex flex-col">
        <span className="text-base font-bold text-text-primary">Guests</span>
        <span className="text-sm text-text-secondary">Ages 2 or above</span>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={guests <= 1}
          className="w-10 h-10 rounded-full border border-border-default flex items-center justify-center text-text-primary disabled:opacity-30 disabled:cursor-not-allowed hover:border-text-primary transition-colors"
          aria-label="Decrease guests"
        >
          -
        </button>
        <span className="w-4 text-center font-bold text-text-primary">{guests}</span>
        <button
          type="button"
          onClick={handleIncrement}
          disabled={guests >= 16}
          className="w-10 h-10 rounded-full border border-border-default flex items-center justify-center text-text-primary disabled:opacity-30 disabled:cursor-not-allowed hover:border-text-primary transition-colors"
          aria-label="Increase guests"
        >
          +
        </button>
      </div>
    </div>
  );
}
