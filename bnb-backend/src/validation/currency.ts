import { z } from 'zod';

export const VALID_CURRENCIES = [
  'USD', 'EUR', 'KES', 'JPY', 'GBP', 'CNY', 'AUD', 'BRL', 'BGN', 'CAD', 'CLP', 'COP', 'CRC', 'CZK', 'DKK', 'EGP', 'AED', 'GHS', 'HKD', 'HUF', 'INR', 'IDR', 'ILS', 'KZT', 'MYR', 'MXN', 'MAD', 'TWD', 'NZD', 'NOK', 'PEN', 'PHP', 'PLN', 'QAR', 'RON', 'SAR', 'SGD', 'ZAR', 'KRW', 'SEK', 'CHF', 'THB', 'TRY', 'UGX', 'UAH', 'UYU', 'VND'
] as const;

export const CurrencySchema = z.enum(VALID_CURRENCIES, { message: 'Invalid currency code' });

export type CurrencyCode = z.infer<typeof CurrencySchema>;
