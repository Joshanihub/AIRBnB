'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { currencyService } from '@/services/currency.service';
import { AlertCircle, ChevronDown, Info } from 'lucide-react';

interface BookingWidgetProps {
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  roomId: number;
  currency?: string;
  showCurrencyConverter?: boolean;
}

export const EnhancedBookingWidget: React.FC<BookingWidgetProps> = ({
  pricePerNight,
  cleaningFee,
  maxGuests,
  roomId,
  currency = 'USD',
  showCurrencyConverter = true
}) => {
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
  const [guests, setGuests] = useState(1);
  const [total, setTotal] = useState(0);
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [convertedPrices, setConvertedPrices] = useState({
    pricePerNight,
    cleaningFee,
    total: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  const SERVICE_FEE_PERCENT = 0.12;

  useEffect(() => {
    loadCurrencies();
    fetchBookedDates();
    const userCurrency = currencyService.getUserPreferredCurrency();
    if (userCurrency !== currency) setSelectedCurrency(userCurrency);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, currency]);

  useEffect(() => {
    if (dates.checkIn && dates.checkOut) calculateTotal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dates, pricePerNight, cleaningFee, selectedCurrency]);

  useEffect(() => {
    if (total > 0 && selectedCurrency !== currency) {
      convertPrices();
    } else {
      setConvertedPrices({ pricePerNight, cleaningFee, total });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, selectedCurrency, pricePerNight, cleaningFee, currency]);

  const loadCurrencies = async () => {
    try {
      const list = await currencyService.getSupportedCurrencies();
      setCurrencies(list);
    } catch { /* silent */ }
  };

  const fetchBookedDates = async () => {
    try {
      const res = await api.get(`/rooms/${roomId}/booked-dates`);
      setBookedDates(res.data.blocked_dates || []);
    } catch { /* silent */ }
  };

  const calculateTotal = () => {
    const start = new Date(dates.checkIn);
    const end = new Date(dates.checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (nights > 0) {
      const subtotal = pricePerNight * nights;
      setTotal(subtotal + cleaningFee + subtotal * SERVICE_FEE_PERCENT);
    }
  };

  const convertPrices = async () => {
    if (selectedCurrency === currency) {
      setConvertedPrices({ pricePerNight, cleaningFee, total });
      return;
    }
    setIsLoading(true);
    try {
      const [pConv, cConv, tConv] = await Promise.all([
        currencyService.convertCurrency({ amount: pricePerNight, fromCurrency: currency, toCurrency: selectedCurrency }),
        currencyService.convertCurrency({ amount: cleaningFee, fromCurrency: currency, toCurrency: selectedCurrency }),
        currencyService.convertCurrency({ amount: total, fromCurrency: currency, toCurrency: selectedCurrency }),
      ]);
      setConvertedPrices({
        pricePerNight: pConv.convertedAmount,
        cleaningFee: cConv.convertedAmount,
        total: tConv.convertedAmount,
      });
    } catch {
      setConvertedPrices({ pricePerNight, cleaningFee, total });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCurrencyChange = (code: string) => {
    setSelectedCurrency(code);
    currencyService.setUserPreferredCurrency(code);
    setShowCurrencyDropdown(false);
  };

  const fmt = (amount: number, code: string) => {
    const info = currencies.find(c => c.code === code);
    const symbol = info?.symbol || code;
    return `${symbol}${amount.toFixed(2)}`;
  };

  const isDateBooked = (d: string) => bookedDates.includes(d);
  const getMinDate = () => new Date().toISOString().split('T')[0];
  const nights = dates.checkIn && dates.checkOut
    ? Math.ceil((new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const convertedSubtotal = convertedPrices.pricePerNight * nights;
  const convertedServiceFee = convertedSubtotal * SERVICE_FEE_PERCENT;

  const labelClass = "block text-[9px] font-black uppercase tracking-[0.2em] text-bnb-silver/50 mb-1";

  return (
    <div className="glass-panel border border-bnb-silver/15 rounded-[32px] p-7 sticky top-24 shadow-2xl">
      {/* Price Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <span className="text-3xl font-black text-bnb-cream">
            {isLoading ? '…' : fmt(convertedPrices.pricePerNight, selectedCurrency)}
          </span>
          <span className="text-bnb-silver/50 text-sm ml-1">/ night</span>
        </div>
        <div className="flex items-center gap-3">
          {showCurrencyConverter && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-bnb-silver border border-bnb-silver/20 rounded-xl hover:border-bnb-accent/50 hover:text-bnb-accent transition-all"
              >
                {selectedCurrency}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showCurrencyDropdown && (
                <div className="absolute right-0 mt-1 w-52 glass-panel border border-bnb-silver/15 rounded-2xl shadow-2xl z-20 overflow-hidden">
                  <div className="max-h-48 overflow-y-auto custom-scrollbar">
                    {currencies.map((curr) => (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => handleCurrencyChange(curr.code)}
                        className={`w-full text-left px-4 py-2.5 text-xs transition-colors ${
                          selectedCurrency === curr.code
                            ? 'bg-bnb-accent/10 text-bnb-accent font-bold'
                            : 'text-bnb-silver/70 hover:bg-bnb-silver/5 hover:text-bnb-cream'
                        }`}
                      >
                        {curr.code} — {curr.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="text-xs font-semibold text-bnb-silver/60 underline cursor-pointer hover:text-bnb-cream transition-colors">
            4.92 · 128 reviews
          </div>
        </div>
      </div>

      {/* Date & Guest Picker */}
      <div className="border border-bnb-silver/20 rounded-2xl mb-4 overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-bnb-silver/20">
          <div className="p-4 hover:bg-bnb-silver/5 transition-colors">
            <label className={labelClass}>Check-in</label>
            <input
              type="date"
              className="w-full bg-transparent text-sm text-bnb-cream outline-none [color-scheme:dark]"
              min={getMinDate()}
              value={dates.checkIn}
              onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
              disabled={isDateBooked(dates.checkIn)}
            />
          </div>
          <div className="p-4 hover:bg-bnb-silver/5 transition-colors">
            <label className={labelClass}>Checkout</label>
            <input
              type="date"
              className="w-full bg-transparent text-sm text-bnb-cream outline-none [color-scheme:dark]"
              min={dates.checkIn || getMinDate()}
              value={dates.checkOut}
              onChange={(e) => setDates({ ...dates, checkOut: e.target.value })}
              disabled={isDateBooked(dates.checkOut)}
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

      {/* Availability Warning */}
      {bookedDates.length > 0 && (
        <div className="flex items-start gap-2 mb-4 p-3 rounded-xl bg-bnb-accent/10 border border-bnb-accent/20">
          <AlertCircle className="w-4 h-4 text-bnb-accent shrink-0 mt-0.5" />
          <p className="text-xs text-bnb-silver/70">Some dates are already booked. Unavailable dates are disabled.</p>
        </div>
      )}

      {/* Currency Conversion Notice */}
      {selectedCurrency !== currency && !isLoading && (
        <div className="flex items-start gap-2 mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-300">
            Prices shown in {selectedCurrency}. Original: {fmt(pricePerNight, currency)} / night
          </p>
        </div>
      )}

      <Button variant="primary" className="w-full h-14 text-base font-bold mb-3" disabled={isLoading}>
        {isLoading ? 'Converting…' : (dates.checkIn && dates.checkOut ? 'Reserve' : 'Check Availability')}
      </Button>

      <p className="text-center text-xs text-bnb-silver/40 mb-5">You won&apos;t be charged yet</p>

      {/* Price Breakdown */}
      {total > 0 && nights > 0 && (
        <div className="space-y-3 pt-4 border-t border-bnb-silver/10">
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">{fmt(convertedPrices.pricePerNight, selectedCurrency)} × {nights} night{nights > 1 ? 's' : ''}</span>
            <span className="text-bnb-cream">{fmt(convertedSubtotal, selectedCurrency)}</span>
          </div>
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">Cleaning fee</span>
            <span className="text-bnb-cream">{fmt(convertedPrices.cleaningFee, selectedCurrency)}</span>
          </div>
          <div className="flex justify-between text-sm text-bnb-silver/70">
            <span className="underline">TrustGuard service fee</span>
            <span className="text-bnb-cream">{fmt(convertedServiceFee, selectedCurrency)}</span>
          </div>
          <div className="flex justify-between font-bold text-bnb-cream pt-3 border-t border-bnb-silver/10">
            <span>Total before taxes</span>
            <span>{fmt(convertedPrices.total, selectedCurrency)}</span>
          </div>
          {selectedCurrency !== currency && (
            <p className="text-xs text-bnb-silver/40">* Converted from {currency} at current exchange rate</p>
          )}
        </div>
      )}
    </div>
  );
};

export default EnhancedBookingWidget;
