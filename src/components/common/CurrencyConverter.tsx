'use client';

import React, { useState, useEffect } from 'react';
import { currencyService, CurrencyConversionRequest, CurrencyConversionResponse, CurrencyInfo } from '@/services/currency.service';

interface CurrencyConverterProps {
  amount?: number;
  fromCurrency?: string;
  toCurrency?: string;
  onConversion?: (conversion: CurrencyConversionResponse) => void;
  showCurrencySelector?: boolean;
  className?: string;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  amount: initialAmount = 1,
  fromCurrency: initialFromCurrency = 'USD',
  toCurrency: initialToCurrency = 'EUR',
  onConversion,
  showCurrencySelector = true,
  className = ''
}) => {
  const [amount, setAmount] = useState(initialAmount);
  const [fromCurrency, setFromCurrency] = useState(initialFromCurrency);
  const [toCurrency, setToCurrency] = useState(initialToCurrency);
  const [currencies, setCurrencies] = useState<CurrencyInfo[]>([]);
  const [conversion, setConversion] = useState<CurrencyConversionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formattedAmount, setFormattedAmount] = useState<string>('');

  useEffect(() => {
    loadSupportedCurrencies();
    if (initialAmount > 0) {
      handleConvert();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSupportedCurrencies = async () => {
    try {
      const currencyList = await currencyService.getSupportedCurrencies();
      setCurrencies(currencyList);
    } catch (err) {
      console.error('Failed to load currencies:', err);
    }
  };

  const handleConvert = async () => {
    if (amount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const request: CurrencyConversionRequest = {
        amount,
        fromCurrency,
        toCurrency
      };

      const result = await currencyService.convertCurrency(request);
      setConversion(result);
      
      // Format the converted amount
      const formatted = await currencyService.formatCurrency(
        result.convertedAmount,
        result.toCurrency
      );
      setFormattedAmount(formatted);
      
      if (onConversion) {
        onConversion(result);
      }
    } catch (err: any) {
      setError(err.message || 'Currency conversion failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setConversion(null);
    setFormattedAmount('');
  };

  const handleAmountChange = (value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setAmount(numValue);
    }
  };

  const getCurrencySymbol = (currencyCode: string): string => {
    const currency = currencies.find(c => c.code === currencyCode);
    return currency?.symbol || currencyCode;
  };

  const getCurrencyName = (currencyCode: string): string => {
    const currency = currencies.find(c => c.code === currencyCode);
    return currency?.name || currencyCode;
  };

  return (
    <div className={`currency-converter ${className}`}>
      <div className="space-y-4">
        {/* Currency Selector */}
        {showCurrencySelector && (
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From
              </label>
              <select
                value={fromCurrency}
                onChange={(e) => {
                  setFromCurrency(e.target.value);
                  setConversion(null);
                  setFormattedAmount('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name} ({currency.symbol})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSwapCurrencies}
              className="mt-6 p-2 text-gray-500 hover:text-gray-700"
              title="Swap currencies"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </button>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To
              </label>
              <select
                value={toCurrency}
                onChange={(e) => {
                  setToCurrency(e.target.value);
                  setConversion(null);
                  setFormattedAmount('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name} ({currency.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">
              {getCurrencySymbol(fromCurrency)}
            </span>
            <input
              type="number"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="Enter amount..."
              className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Convert Button */}
        <button
          onClick={handleConvert}
          disabled={isLoading || amount <= 0}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Converting...' : 'Convert'}
        </button>

        {/* Error */}
        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Conversion Result */}
        {conversion && (
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Exchange Rate:</span>
                <span className="font-medium">
                  1 {fromCurrency} = {conversion.rate.toFixed(6)} {toCurrency}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Original Amount:</span>
                <span className="font-medium">
                  {getCurrencySymbol(fromCurrency)} {amount.toFixed(2)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Converted Amount:</span>
                <span className="font-medium text-lg text-blue-600">
                  {formattedAmount || `${getCurrencySymbol(toCurrency)} ${conversion.convertedAmount.toFixed(2)}`}
                </span>
              </div>
              
              <div className="text-xs text-gray-500 mt-2">
                Last updated: {new Date(conversion.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Currency Info */}
        {showCurrencySelector && currencies.length > 0 && (
          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <span className="font-medium">{getCurrencyName(fromCurrency)}</span>
              <div className="text-xs">{fromCurrency}</div>
            </div>
            <div className="text-right">
              <span className="font-medium">{getCurrencyName(toCurrency)}</span>
              <div className="text-xs">{toCurrency}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurrencyConverter;
