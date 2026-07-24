'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, DollarSign, Euro, PoundSterling, CircleDollarSign, Coins } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import clsx from 'clsx';
import { CurrencyCode } from '@/utils/localeDetection';

// Group currencies by region
const currencyGroups = {
  'North America': [
    { code: 'USD', name: 'US Dollar', symbol: '$', icon: DollarSign },
    { code: 'CAD', name: 'Canadian Dollar', symbol: '$', icon: DollarSign },
    { code: 'MXN', name: 'Mexican Peso', symbol: '$', icon: DollarSign },
  ],
  'Europe': [
    { code: 'EUR', name: 'Euro', symbol: '€', icon: Euro },
    { code: 'GBP', name: 'British Pound', symbol: '£', icon: PoundSterling },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', icon: Coins },
    { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', icon: Coins },
    { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', icon: Coins },
    { code: 'DKK', name: 'Danish Krone', symbol: 'kr', icon: Coins },
    { code: 'PLN', name: 'Polish Złoty', symbol: 'zł', icon: Coins },
    { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', icon: Coins },
    { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', icon: Coins },
    { code: 'RON', name: 'Romanian Leu', symbol: 'lei', icon: Coins },
    { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв.', icon: Coins },
  ],
  'Asia Pacific': [
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥', icon: CircleDollarSign },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', icon: CircleDollarSign },
    { code: 'AUD', name: 'Australian Dollar', symbol: '$', icon: DollarSign },
    { code: 'NZD', name: 'New Zealand Dollar', symbol: '$', icon: DollarSign },
    { code: 'HKD', name: 'Hong Kong Dollar', symbol: '$', icon: DollarSign },
    { code: 'SGD', name: 'Singapore Dollar', symbol: '$', icon: DollarSign },
    { code: 'KRW', name: 'South Korean Won', symbol: '₩', icon: Coins },
    { code: 'TWD', name: 'New Taiwan Dollar', symbol: '$', icon: DollarSign },
    { code: 'THB', name: 'Thai Baht', symbol: '฿', icon: Coins },
    { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', icon: Coins },
    { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', icon: Coins },
    { code: 'PHP', name: 'Philippine Peso', symbol: '₱', icon: Coins },
    { code: 'VND', name: 'Vietnamese Đồng', symbol: '₫', icon: Coins },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', icon: Coins },
  ],
  'Middle East & Africa': [
    { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', icon: Coins },
    { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', icon: Coins },
    { code: 'SAR', name: 'Saudi Riyal', symbol: 'SR', icon: Coins },
    { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', icon: Coins },
    { code: 'EGP', name: 'Egyptian Pound', symbol: 'ج.م', icon: Coins },
    { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', icon: Coins },
    { code: 'UGX', name: 'Ugandan Shilling', symbol: 'USh', icon: Coins },
    { code: 'ZAR', name: 'South African Rand', symbol: 'R', icon: Coins },
    { code: 'MAD', name: 'Moroccan Dirham', symbol: 'DH', icon: Coins },
  ],
  'South America': [
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', icon: DollarSign },
    { code: 'CLP', name: 'Chilean Peso', symbol: '$', icon: DollarSign },
    { code: 'COP', name: 'Colombian Peso', symbol: '$', icon: DollarSign },
    { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', icon: Coins },
    { code: 'UYU', name: 'Uruguayan Peso', symbol: '$U', icon: Coins },
    { code: 'CRC', name: 'Costa Rican Colón', symbol: '₡', icon: Coins },
  ],
  'Eastern Europe & Central Asia': [
    { code: 'RUB', name: 'Russian Ruble', symbol: '₽', icon: Coins },
    { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', icon: Coins },
    { code: 'KZT', name: 'Kazakhstani Tenge', symbol: '₸', icon: Coins },
    { code: 'TRY', name: 'Turkish Lira', symbol: '₺', icon: Coins },
    { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', icon: Coins },
  ]
};

// Flatten all currencies for search functionality
const allCurrencies = Object.values(currencyGroups).flat();

interface CurrencySelectorProps {
  variant?: 'footer' | 'admin' | 'default';
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const CurrencySelector = ({ isOpen, onToggle, onClose, variant = 'default' }: CurrencySelectorProps) => {
  const { currency, changeCurrency, t } = useTranslation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleCurrencySelect = (newCurrency: typeof currency) => {
    changeCurrency(newCurrency as CurrencyCode);
    onClose();
  };

  const currentCurrency = allCurrencies.find(c => c.code === currency);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={onToggle}
        className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group font-black text-[10px] uppercase tracking-widest text-bnb-silver/60"
        aria-label={`Select currency. Currently selected: ${currentCurrency?.code || 'USD'} - ${currentCurrency?.name || 'US Dollar'}`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        <span className="text-bnb-accent">{currentCurrency?.symbol || '$'}</span>
        <span>{currentCurrency?.code || 'USD'}</span>
        <ChevronDown
          size={14}
          className={clsx(
            "transition-transform",
            isOpen ? "rotate-180" : ""
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute bottom-full mb-2 right-0 w-80 bg-bnb-dark/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl z-50 max-h-96 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-sm font-bold text-bnb-cream mb-3 uppercase tracking-wider">
              {t('common.select_currency')}
            </h3>
            <div className="space-y-4">
              {Object.entries(currencyGroups).map(([region, currencies]) => (
                <div key={region}>
                  <h4 className="text-xs font-semibold text-bnb-silver/60 mb-2 uppercase tracking-wider">
                    {region}
                  </h4>
                  <div 
                    className="space-y-1"
                    role="listbox"
                    aria-label={`${region} currencies`}
                  >
                    {currencies.map((option) => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.code}
                          onClick={() => handleCurrencySelect(option.code as CurrencyCode)}
                          className={clsx(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all hover:bg-white/5",
                            currency === option.code
                              ? "bg-bnb-accent/20 text-bnb-accent"
                              : "text-bnb-silver hover:text-bnb-cream"
                          )}
                          role="option"
                          aria-selected={currency === option.code}
                          aria-label={`Select ${option.name} (${option.code}) - ${option.symbol}`}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleCurrencySelect(option.code as CurrencyCode);
                            }
                          }}
                        >
                          <Icon size={16} />
                          <div className="flex-1">
                            <div className="text-sm font-medium">{option.name}</div>
                            <div className="text-xs opacity-60">{option.symbol} {option.code}</div>
                          </div>
                          {currency === option.code && (
                            <div className="w-2 h-2 bg-bnb-accent rounded-full" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
