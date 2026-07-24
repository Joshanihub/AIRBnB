'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { AiSearchInput } from './AiSearchInput';
import { ModernDatePicker } from './ModernDatePicker';
import { GuestSelect } from './GuestSelect';
import { clsx } from 'clsx';
import { useTranslation } from '@/hooks/useTranslation';

export function DesktopSearchBar() {
  const router = useRouter();
  const { t } = useTranslation();
  
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [activePopover, setActivePopover] = useState<'dates' | 'guests' | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActivePopover(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleManualSubmit = () => {
    if (!location.trim() && !checkIn && !checkOut && guests <= 1) return;
    const params = new URLSearchParams();
    if (location.trim()) params.append('location', location.trim());
    if (checkIn) params.append('check_in', checkIn);
    if (checkOut) params.append('check_out', checkOut);
    if (guests > 1) params.append('guests', guests.toString());
    
    setActivePopover(null);
    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <div className="relative w-full h-12" ref={containerRef}>
      <div className="flex items-center bg-surface-primary border border-border-default rounded-full shadow-sm hover:shadow-md transition-shadow duration-200 h-12 relative z-20">
        {/* Mode Toggle */}
        <button 
          onClick={() => {
            setMode(mode === 'manual' ? 'ai' : 'manual');
            setActivePopover(null);
          }}
          className={clsx(
            "h-full px-4 flex items-center justify-center border-r border-border-default transition-colors rounded-l-full",
            mode === 'ai' ? "bg-surface-secondary" : "hover:bg-surface-secondary/50"
          )}
          title={mode === 'manual' ? "Switch to natural language search" : "Switch to manual search"}
        >
          <Search className={clsx("w-4 h-4", mode === 'ai' ? "text-brand-primary" : "text-text-secondary")} />
        </button>

        {/* Input Area */}
        <div className="flex-1 flex items-center h-full min-w-0">
          {mode === 'ai' ? (
            <div className="flex-1 h-full flex items-center px-2 min-w-0">
              <AiSearchInput 
                variant="minimal"
                className="!shadow-none !max-w-none [&>div]:!border-none [&>div]:!bg-transparent [&>div]:!shadow-none [&>div]:!p-0 [&_input]:!py-0 [&_input]:!text-sm" 
              />
            </div>
          ) : (
            <div className="flex-1 flex items-center h-full divide-x divide-border-default min-w-0">
              <input 
                type="text" 
                placeholder="Anywhere"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-sm font-medium text-text-primary placeholder:text-text-primary px-4 h-full truncate"
              />
              <button 
                onClick={() => setActivePopover(activePopover === 'dates' ? null : 'dates')}
                className={clsx(
                  "px-4 text-sm h-full whitespace-nowrap transition-colors",
                  activePopover === 'dates' || checkIn || checkOut ? "text-brand-primary font-medium" : "text-text-secondary hover:text-text-primary"
                )}
              >
                {checkIn && checkOut ? `${new Date(checkIn).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})} - ${new Date(checkOut).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}` : checkIn ? new Date(checkIn).toLocaleDateString() : 'Any week'}
              </button>
              <button 
                onClick={() => setActivePopover(activePopover === 'guests' ? null : 'guests')}
                className={clsx(
                  "px-4 text-sm h-full whitespace-nowrap transition-colors",
                  activePopover === 'guests' || guests > 1 ? "text-brand-primary font-medium" : "text-text-secondary hover:text-text-primary"
                )}
              >
                {guests > 1 ? `${guests} guests` : 'Add guests'}
              </button>
            </div>
          )}
        </div>

        {/* Submit Button */}
        {mode === 'manual' && (
          <div className="pr-2 pl-1 flex items-center h-full shrink-0">
            <button 
              onClick={handleManualSubmit}
              className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center hover:bg-brand-primary-dark transition-colors"
            >
              <Search className="w-4 h-4 text-white" />
            </button>
          </div>
        )}
      </div>

      {/* Popovers */}
      {mode === 'manual' && activePopover === 'dates' && (
        <div className="absolute top-[calc(100%+16px)] left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
          <ModernDatePicker 
            checkIn={checkIn}
            checkOut={checkOut}
            onCheckInChange={setCheckIn}
            onCheckOutChange={setCheckOut}
            isOpen={true}
            hideTrigger={true}
            onOpenChange={(open) => {
              if (!open) setActivePopover(null);
            }}
          />
        </div>
      )}

      {mode === 'manual' && activePopover === 'guests' && (
        <div className="absolute top-[calc(100%+16px)] right-0 z-50 animate-in fade-in slide-in-from-top-4 duration-200">
          <GuestSelect 
            guests={guests}
            onChange={setGuests}
          />
        </div>
      )}
    </div>
  );
}
