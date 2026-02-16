'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { currencyService, CurrencyConversionResponse } from '@/services/currency.service';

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
  const [convertedPrices, setConvertedPrices] = useState<{
    pricePerNight: number;
    cleaningFee: number;
    total: number;
  }>({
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
    
    // Load user's preferred currency
    const userCurrency = currencyService.getUserPreferredCurrency();
    if (userCurrency !== currency) {
      setSelectedCurrency(userCurrency);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, currency]);

  useEffect(() => {
    if (dates.checkIn && dates.checkOut) {
      calculateTotal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dates, pricePerNight, cleaningFee, selectedCurrency]);

  useEffect(() => {
    if (total > 0 && selectedCurrency !== currency) {
      convertPrices();
    } else {
      setConvertedPrices({
        pricePerNight,
        cleaningFee,
        total
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, selectedCurrency, pricePerNight, cleaningFee, currency]);

  const loadCurrencies = async () => {
    try {
      const currencyList = await currencyService.getSupportedCurrencies();
      setCurrencies(currencyList);
    } catch (error) {
      console.error('Failed to load currencies:', error);
    }
  };

  const fetchBookedDates = async () => {
    try {
      const response = await api.get(`/rooms/${roomId}/booked-dates`);
      setBookedDates(response.data.blocked_dates || []);
    } catch (error) {
      console.error('Failed to fetch booked dates:', error);
    }
  };

  const calculateTotal = () => {
    const start = new Date(dates.checkIn);
    const end = new Date(dates.checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (nights > 0) {
      const subtotal = pricePerNight * nights;
      const serviceFee = subtotal * SERVICE_FEE_PERCENT;
      setTotal(subtotal + cleaningFee + serviceFee);
    }
  };

  const convertPrices = async () => {
    if (selectedCurrency === currency) {
      setConvertedPrices({
        pricePerNight,
        cleaningFee,
        total
      });
      return;
    }

    setIsLoading(true);
    try {
      // Convert all prices in parallel
      const [pricePerNightConv, cleaningFeeConv, totalConv] = await Promise.all([
        currencyService.convertCurrency({
          amount: pricePerNight,
          fromCurrency: currency,
          toCurrency: selectedCurrency
        }),
        currencyService.convertCurrency({
          amount: cleaningFee,
          fromCurrency: currency,
          toCurrency: selectedCurrency
        }),
        currencyService.convertCurrency({
          amount: total,
          fromCurrency: currency,
          toCurrency: selectedCurrency
        })
      ]);

      setConvertedPrices({
        pricePerNight: pricePerNightConv.convertedAmount,
        cleaningFee: cleaningFeeConv.convertedAmount,
        total: totalConv.convertedAmount
      });
    } catch (error) {
      console.error('Failed to convert prices:', error);
      // Fallback to original prices
      setConvertedPrices({
        pricePerNight,
        cleaningFee,
        total
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCurrencyChange = (newCurrency: string) => {
    setSelectedCurrency(newCurrency);
    currencyService.setUserPreferredCurrency(newCurrency);
    setShowCurrencyDropdown(false);
  };

  const formatCurrency = (amount: number, currencyCode: string) => {
    const currencyInfo = currencies.find(c => c.code === currencyCode);
    const symbol = currencyInfo?.symbol || currencyCode;
    return `${symbol}${amount.toFixed(2)}`;
  };

  const isDateBooked = (dateStr: string) => {
    return bookedDates.includes(dateStr);
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const nights = dates.checkIn && dates.checkOut 
    ? Math.ceil((new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const subtotal = pricePerNight * nights;
  const serviceFee = subtotal * SERVICE_FEE_PERCENT;
  const convertedSubtotal = convertedPrices.pricePerNight * nights;
  const convertedServiceFee = convertedSubtotal * SERVICE_FEE_PERCENT;

  return (
    <div className="border border-surface-border rounded-bnb p-6 shadow-premium sticky top-24 bg-white">
      {/* Header with Currency Selector */}
      <div className="flex justify-between items-baseline mb-6">
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-bold">
            {isLoading ? '...' : formatCurrency(convertedPrices.pricePerNight, selectedCurrency)}
          </span>
          <span className="text-brand-gray"> / night</span>
        </div>
        
        {showCurrencyConverter && (
          <div className="relative">
            <button
              onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
              className="flex items-center space-x-1 px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <span>{selectedCurrency}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showCurrencyDropdown && (
              <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-300 rounded-md shadow-lg z-10">
                <div className="max-h-48 overflow-y-auto">
                  {currencies.map((curr) => (
                    <button
                      key={curr.code}
                      onClick={() => handleCurrencyChange(curr.code)}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                        selectedCurrency === curr.code ? 'bg-blue-50 text-blue-600' : ''
                      }`}
                    >
                      {curr.code} - {curr.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        <div className="text-sm font-semibold underline">4.92 · 128 reviews</div>
      </div>

      {/* Date and Guest Selection */}
      <div className="border border-brand-gray rounded-lg mb-4">
        <div className="grid grid-cols-2 border-b border-brand-gray">
          <div className="p-3 border-r border-brand-gray">
            <label className="text-[10px] font-bold uppercase">Check-in</label>
            <input
              type="date"
              className="w-full text-sm outline-none"
              min={getMinDate()}
              onChange={(e) => setDates({...dates, checkIn: e.target.value})}
              disabled={isDateBooked(dates.checkIn)}
              title={isDateBooked(dates.checkIn) ? 'This date is already booked' : ''}
            />
          </div>
          <div className="p-3">
            <label className="text-[10px] font-bold uppercase">Checkout</label>
            <input
              type="date"
              className="w-full text-sm outline-none"
              min={dates.checkIn || getMinDate()}
              onChange={(e) => setDates({...dates, checkOut: e.target.value})}
              disabled={isDateBooked(dates.checkOut)}
              title={isDateBooked(dates.checkOut) ? 'This date is already booked' : ''}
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

      {/* Booked dates warning */}
      {bookedDates.length > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            Some dates are already booked. Unavailable dates are disabled.
          </p>
        </div>
      )}

      {/* Currency conversion notice */}
      {selectedCurrency !== currency && !isLoading && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            Prices shown in {selectedCurrency}. Original price: {formatCurrency(pricePerNight, currency)} / night
          </p>
        </div>
      )}

      {/* Reserve Button */}
      <Button variant="primary" className="w-full py-4 text-lg mb-4" disabled={isLoading}>
        {isLoading ? 'Converting...' : (dates.checkIn && dates.checkOut ? 'Reserve' : 'Check Availability')}
      </Button>

      <p className="text-center text-sm text-brand-gray mb-6">You won&apos;t be charged yet</p>

      {/* Price Breakdown */}
      {total > 0 && (
        <div className="space-y-4">
          <div className="flex justify-between text-brand-dark">
            <span className="underline">
              {formatCurrency(convertedPrices.pricePerNight, selectedCurrency)} x {nights} nights
            </span>
            <span>{formatCurrency(convertedSubtotal, selectedCurrency)}</span>
          </div>
          <div className="flex justify-between text-brand-dark">
            <span className="underline">Cleaning fee</span>
            <span>{formatCurrency(convertedPrices.cleaningFee, selectedCurrency)}</span>
          </div>
          <div className="flex justify-between text-brand-dark">
            <span className="underline">TrustGuard service fee</span>
            <span>{formatCurrency(convertedServiceFee, selectedCurrency)}</span>
          </div>
          <hr className="border-surface-border" />
          <div className="flex justify-between font-bold text-lg pt-2">
            <span>Total before taxes</span>
            <span>{formatCurrency(convertedPrices.total, selectedCurrency)}</span>
          </div>
          
          {selectedCurrency !== currency && (
            <div className="text-xs text-gray-500 mt-2">
              * Converted from {currency} at current exchange rate
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EnhancedBookingWidget;
