'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Users, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import { clsx } from 'clsx';

interface MobileBookingWidgetProps {
  price: number;
  currency?: string;
  rating?: number;
  reviewCount?: number;
  onBook: () => void;
  isAvailable?: boolean;
  minNights?: number;
  maxNights?: number;
}

export function MobileBookingWidget({
  price,
  currency = 'USD',
  rating,
  reviewCount,
  onBook,
  isAvailable = true,
  minNights = 1,
  maxNights = 30
}: MobileBookingWidgetProps) {
  const [showSheet, setShowSheet] = useState(false);
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [guests, setGuests] = useState(1);
  const [guestSheetOpen, setGuestSheetOpen] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const nights = calculateNights();
  const totalPrice = nights * price;

  return (
    <>
      {/* Fixed Bottom Bar */}
      <div className="mobile-booking-bar md:hidden">
        <div className="mobile-booking-price">
          <div className="mobile-booking-price-value">
            {formatPrice(price)}
            <span className="mobile-booking-price-period"> /night</span>
          </div>
          {rating && (
            <div className="flex items-center gap-1 text-xs text-bnb-silver/60">
              <span className="text-bnb-accent">★</span>
              <span>{rating.toFixed(1)}</span>
              {reviewCount && <span>({reviewCount})</span>}
            </div>
          )}
        </div>
        
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => setShowSheet(true)}
          disabled={!isAvailable}
          className={clsx(
            'mobile-booking-btn',
            !isAvailable && 'opacity-50 cursor-not-allowed'
          )}
        >
          {isAvailable ? 'Reserve' : 'Unavailable'}
        </motion.button>
      </div>

      {/* Booking Bottom Sheet */}
      <AnimatePresence>
        {showSheet && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSheet(false)}
              className="fixed inset-0 bg-black/60 z-[200]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="mobile-bottom-sheet open"
              style={{ maxHeight: '85vh' }}
            >
              <div className="mobile-sheet-handle" />
              
              {/* Header */}
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold text-lg text-bnb-cream">Select dates</h3>
                <p className="text-sm text-bnb-silver/60 mt-1">
                  {minNights} night minimum stay
                </p>
              </div>

              {/* Date Selection */}
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {/* Check-in */}
                  <div>
                    <label className="mobile-label">Check-in</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="mobile-input"
                    />
                  </div>
                  
                  {/* Check-out */}
                  <div>
                    <label className="mobile-label">Check-out</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      className="mobile-input"
                    />
                  </div>
                </div>

                {/* Quick Date Selection */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {[
                    { label: 'Tonight', days: 1 },
                    { label: 'Weekend', days: 2 },
                    { label: '1 Week', days: 7 },
                  ].map((option) => (
                    <button
                      key={option.label}
                      onClick={() => {
                        const today = new Date();
                        const checkInDate = new Date(today);
                        const checkOutDate = new Date(today);
                        checkOutDate.setDate(today.getDate() + option.days);
                        setCheckIn(checkInDate.toISOString().split('T')[0]);
                        setCheckOut(checkOutDate.toISOString().split('T')[0]);
                      }}
                      className="mobile-filter-chip whitespace-nowrap"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                {/* Guests */}
                <div>
                  <label className="mobile-label">Guests</label>
                  <button
                    onClick={() => setGuestSheetOpen(!guestSheetOpen)}
                    className="mobile-input flex items-center justify-between"
                  >
                    <span>{guests} {guests === 1 ? 'Guest' : 'Guests'}</span>
                    {guestSheetOpen ? (
                      <ChevronUp className="w-4 h-4 text-bnb-silver" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-bnb-silver" />
                    )}
                  </button>
                  
                  <AnimatePresence>
                    {guestSheetOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center justify-between p-4 bg-bnb-glass/20 rounded-xl mt-2">
                          <span className="text-bnb-cream font-medium">Guests</span>
                          <div className="flex items-center gap-4">
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setGuests(Math.max(1, guests - 1))}
                              disabled={guests <= 1}
                              className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
                            >
                              <Minus className="w-4 h-4" />
                            </motion.button>
                            <span className="text-lg font-bold text-bnb-cream w-8 text-center">
                              {guests}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setGuests(Math.min(10, guests + 1))}
                              disabled={guests >= 10}
                              className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
                            >
                              <Plus className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Price Summary */}
              {nights > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-bnb-glass/20 border-t border-white/10"
                >
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-bnb-silver/60">
                      <span>{formatPrice(price)} × {nights} nights</span>
                      <span>{formatPrice(totalPrice)}</span>
                    </div>
                    <div className="flex justify-between text-bnb-silver/60">
                      <span>Service fee</span>
                      <span>{formatPrice(Math.round(totalPrice * 0.12))}</span>
                    </div>
                    <div className="h-px bg-white/10 my-2" />
                    <div className="flex justify-between font-bold text-bnb-cream text-base">
                      <span>Total</span>
                      <span>{formatPrice(totalPrice + Math.round(totalPrice * 0.12))}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Reserve Button */}
              <div className="p-4 border-t border-white/10">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (checkIn && checkOut) {
                      onBook();
                      setShowSheet(false);
                    }
                  }}
                  disabled={!checkIn || !checkOut}
                  className={clsx(
                    'w-full py-4 rounded-xl font-bold text-lg transition-all',
                    checkIn && checkOut
                      ? 'bg-bnb-accent text-white'
                      : 'bg-bnb-glass/40 text-bnb-silver/60'
                  )}
                >
                  {checkIn && checkOut ? 'Reserve' : 'Select dates'}
                </motion.button>
                <p className="text-center text-xs text-bnb-silver/40 mt-2">
                  You won&apos;t be charged yet
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// Mobile Date Range Picker
export function MobileDateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  minNights = 1
}: {
  startDate?: string;
  endDate?: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  minNights?: number;
}) {
  return (
    <div className="mobile-input-group">
      <label className="mobile-label">Dates</label>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <input
            type="date"
            value={startDate || ''}
            onChange={(e) => onStartDateChange(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="mobile-input"
            placeholder="Check-in"
          />
        </div>
        <div>
          <input
            type="date"
            value={endDate || ''}
            onChange={(e) => onEndDateChange(e.target.value)}
            min={startDate || new Date().toISOString().split('T')[0]}
            className="mobile-input"
            placeholder="Check-out"
          />
        </div>
      </div>
    </div>
  );
}

// Mobile Guest Selector
export function MobileGuestSelector({
  value = 1,
  onChange,
  maxGuests = 10,
  minGuests = 1
}: {
  value?: number;
  onChange: (value: number) => void;
  maxGuests?: number;
  minGuests?: number;
}) {
  return (
    <div className="mobile-input-group">
      <label className="mobile-label">Guests</label>
      <div className="flex items-center justify-between p-4 bg-bnb-glass/20 rounded-xl border border-bnb-silver/20">
        <span className="text-bnb-cream font-medium">
          {value} {value === 1 ? 'Guest' : 'Guests'}
        </span>
        <div className="flex items-center gap-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(Math.max(minGuests, value - 1))}
            disabled={value <= minGuests}
            className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
          >
            <Minus className="w-4 h-4" />
          </motion.button>
          <span className="text-lg font-bold text-bnb-cream w-8 text-center">
            {value}
          </span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(Math.min(maxGuests, value + 1))}
            disabled={value >= maxGuests}
            className="w-10 h-10 rounded-full border border-bnb-silver/30 flex items-center justify-center text-bnb-cream disabled:opacity-30"
          >
            <Plus className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}