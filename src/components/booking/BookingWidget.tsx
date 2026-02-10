'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';

interface BookingWidgetProps {
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  roomId: number;
}

export const BookingWidget: React.FC<BookingWidgetProps> = ({ pricePerNight, cleaningFee, maxGuests, roomId }) => {
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
  const [guests, setGuests] = useState(1);
  const [total, setTotal] = useState(0);
  const [bookedDates, setBookedDates] = useState<string[]>([]);

  const SERVICE_FEE_PERCENT = 0.12;

  useEffect(() => {
    // Fetch booked dates for this room
    const fetchBookedDates = async () => {
      try {
        const response = await api.get(`/rooms/${roomId}/booked-dates`);
        setBookedDates(response.data.blocked_dates || []);
      } catch (error) {
        console.error('Failed to fetch booked dates:', error);
      }
    };

    if (roomId) {
      fetchBookedDates();
    }
  }, [roomId]);

  useEffect(() => {
    if (dates.checkIn && dates.checkOut) {
      const start = new Date(dates.checkIn);
      const end = new Date(dates.checkOut);
      const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

      if (nights > 0) {
        const subtotal = pricePerNight * nights;
        const serviceFee = subtotal * SERVICE_FEE_PERCENT;
        setTotal(subtotal + cleaningFee + serviceFee);
      }
    }
  }, [dates, pricePerNight, cleaningFee]);

  const isDateBooked = (dateStr: string) => {
    return bookedDates.includes(dateStr);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="border border-surface-border rounded-bnb p-6 shadow-premium sticky top-24 bg-white">
      <div className="flex justify-between items-baseline mb-6">
        <div>
          <span className="text-2xl font-bold">${pricePerNight}</span>
          <span className="text-brand-gray"> / night</span>
        </div>
        <div className="text-sm font-semibold underline">4.92 · 128 reviews</div>
      </div>

      <div className="border border-brand-gray rounded-lg mb-4">
        <div className="grid grid-cols-2 border-b border-brand-gray">
          <div className="p-3 border-r border-brand-gray">
            <label className="text-[10px] font-bold uppercase">Check-in</label>
            <input
              type="date"
              className="w-full text-sm outline-none"
              min={getMinDate()}
              onChange={(e) => setDates({...dates, checkIn: e.target.value})}
              // Disable booked dates
              {...(isDateBooked(dates.checkIn) ? { disabled: true, title: 'This date is already booked' } : {})}
            />
          </div>
          <div className="p-3">
            <label className="text-[10px] font-bold uppercase">Checkout</label>
            <input
              type="date"
              className="w-full text-sm outline-none"
              min={dates.checkIn || getMinDate()}
              onChange={(e) => setDates({...dates, checkOut: e.target.value})}
              // Disable booked dates
              {...(isDateBooked(dates.checkOut) ? { disabled: true, title: 'This date is already booked' } : {})}
            />
          </div>
        </div>
        <div className="p-3">
          <label className="text-[10px] font-bold uppercase">Guests</label>
          <select
            className="w-full text-sm outline-none bg-transparent"
            value={guests}
            onChange={(e) => setGuests(parseInt(e.target.value))}
          >
            {[...Array(maxGuests)].map((_, i) => (
              <option key={i+1} value={i+1}>{i+1} guest{i > 0 ? 's' : ''}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Show booked dates warning */}
      {bookedDates.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            Some dates are already booked. Unavailable dates are disabled.
          </p>
        </div>
      )}

      <Button variant="primary" className="w-full py-4 text-lg mb-4">
        {dates.checkIn && dates.checkOut ? 'Reserve' : 'Check Availability'}
      </Button>

      <p className="text-center text-sm text-brand-gray mb-6">You won't be charged yet</p>

      {total > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between text-brand-dark">
            <span className="underline">${pricePerNight} x {Math.ceil((new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights</span>
            <span>${total - cleaningFee - (total - cleaningFee) * (SERVICE_FEE_PERCENT / (1 + SERVICE_FEE_PERCENT))}</span>
          </div>
          <div className="flex justify-between text-brand-dark">
            <span className="underline">Cleaning fee</span>
            <span>${cleaningFee}</span>
          </div>
          <div className="flex justify-between text-brand-dark">
            <span className="underline">TrustGuard service fee</span>
            <span>${Math.round((total - cleaningFee) * (SERVICE_FEE_PERCENT / (1 + SERVICE_FEE_PERCENT)))}</span>
          </div>
          <hr className="border-surface-border" />
          <div className="flex justify-between font-bold text-lg pt-2">
            <span>Total before taxes</span>
            <span>${Math.round(total)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
