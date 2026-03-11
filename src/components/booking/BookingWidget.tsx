'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { Calendar, Users, AlertCircle } from 'lucide-react';

interface BookingWidgetProps {
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  roomId: number;
}

export const BookingWidget: React.FC<BookingWidgetProps> = ({ pricePerNight, cleaningFee, maxGuests, roomId }) => {
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
  const [guests, setGuests] = useState(1);
  const [bookedDates, setBookedDates] = useState<string[]>([]);

  const SERVICE_FEE_PERCENT = 0.12;

  useEffect(() => {
    const fetchBookedDates = async () => {
      try {
        const response = await api.get(`/rooms/${roomId}/booked-dates`);
        setBookedDates(response.data.blocked_dates || []);
      } catch (error) {
        console.error('Failed to fetch booked dates:', error);
      }
    };
    if (roomId) fetchBookedDates();
  }, [roomId]);

  const total = useMemo(() => {
    if (dates.checkIn && dates.checkOut) {
      const start = new Date(dates.checkIn);
      const end = new Date(dates.checkOut);
      const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      if (nights > 0) {
        const subtotal = pricePerNight * nights;
        const serviceFee = subtotal * SERVICE_FEE_PERCENT;
        return subtotal + cleaningFee + serviceFee;
      }
    }
    return 0;
  }, [dates, pricePerNight, cleaningFee]);

  const isDateBooked = (dateStr: string) => bookedDates.includes(dateStr);
  const getMinDate = () => new Date().toISOString().split('T')[0];

  const nights = dates.checkIn && dates.checkOut
    ? Math.ceil((new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const labelClass = "block text-[9px] font-black uppercase tracking-[0.2em] text-bnb-silver/50 mb-1";
  const inputClass = "w-full bg-transparent text-sm text-bnb-cream outline-none [color-scheme:dark]";

  return (
    <div className="glass-panel border border-bnb-silver/15 rounded-[32px] p-7 sticky top-24 shadow-2xl">
      {/* Price Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <span className="text-3xl font-black text-bnb-cream">${pricePerNight}</span>
          <span className="text-bnb-silver/50 text-sm font-medium ml-1">/ night</span>
        </div>
        <div className="text-xs font-semibold text-bnb-silver/60 underline cursor-pointer hover:text-bnb-cream transition-colors">
          4.92 · 128 reviews
        </div>
      </div>

      {/* Date & Guest Picker */}
      <div className="border border-bnb-silver/20 rounded-2xl mb-4 overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-bnb-silver/20">
          <div className="p-4 hover:bg-bnb-silver/5 transition-colors">
            <label className={labelClass}>Check-in</label>
            <input
              type="date"
              className={inputClass}
              min={getMinDate()}
              value={dates.checkIn}
              onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
              disabled={isDateBooked(dates.checkIn)}
              title={isDateBooked(dates.checkIn) ? 'This date is already booked' : ''}
            />
          </div>
          <div className="p-4 hover:bg-bnb-silver/5 transition-colors">
            <label className={labelClass}>Checkout</label>
            <input
              type="date"
              className={inputClass}
              min={dates.checkIn || getMinDate()}
              value={dates.checkOut}
              onChange={(e) => setDates({ ...dates, checkOut: e.target.value })}
              disabled={isDateBooked(dates.checkOut)}
              title={isDateBooked(dates.checkOut) ? 'This date is already booked' : ''}
            />
          </div>
        </div>
        <div className="border-t border-bnb-silver/20 p-4 hover:bg-bnb-silver/5 transition-colors">
          <label className={labelClass}>Guests</label>
          <select
            className="w-full bg-transparent text-sm text-bnb-cream outline-none"
            value={guests}
            onChange={(e) => setGuests(parseInt(e.target.value))}
          >
            {[...Array(maxGuests)].map((_, i) => (
              <option key={i + 1} value={i + 1} className="bg-bnb-dark">
                {i + 1} guest{i > 0 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Booked Dates Warning */}
      {bookedDates.length > 0 && (
        <div className="flex items-start gap-2 mb-4 p-3 rounded-xl bg-bnb-accent/10 border border-bnb-accent/20">
          <AlertCircle className="w-4 h-4 text-bnb-accent shrink-0 mt-0.5" />
          <p className="text-xs text-bnb-silver/70">
            Some dates are already booked. Unavailable dates are disabled.
          </p>
        </div>
      )}

      <Button variant="primary" className="w-full h-14 text-base font-bold mb-3">
        {dates.checkIn && dates.checkOut ? 'Reserve' : 'Check Availability'}
      </Button>

      <p className="text-center text-xs text-bnb-silver/40 mb-5">You won&apos;t be charged yet</p>

      {/* Price Breakdown */}
      {total > 0 && nights > 0 && (
        <div className="space-y-3 pt-4 border-t border-bnb-silver/10">
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">${pricePerNight} × {nights} night{nights > 1 ? 's' : ''}</span>
            <span className="text-bnb-cream">${pricePerNight * nights}</span>
          </div>
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">Cleaning fee</span>
            <span className="text-bnb-cream">${cleaningFee}</span>
          </div>
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">TrustGuard service fee</span>
            <span className="text-bnb-cream">${Math.round(pricePerNight * nights * SERVICE_FEE_PERCENT)}</span>
          </div>
          <div className="flex justify-between font-bold text-bnb-cream pt-3 border-t border-bnb-silver/10">
            <span>Total before taxes</span>
            <span>${Math.round(total)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
