/**
 * Multi-Provider Currency Exchange Service
 * 
 * Supports multiple currency APIs with automatic fallback:
 * 1. ExchangeRate.host (Primary) - No API key required, 168 currencies
 * 2. ExConvert (Fallback) - Unlimited requests, 145+ currencies
 * 3. ForexRateAPI (Backup) - 150+ currencies, free tier
 * 4. UniRateAPI (Crypto support) - 593 currencies + crypto
 * 
 * Architecture: Client → API Gateway → Currency Service → Cache (Redis)
 * Cache rates for 15-30 minutes to avoid rate limits
 */

import axios from 'axios';
import { CacheService } from './cache.service';

// Types
export interface CurrencyRate {
  code: string;
  rate: number;
  name?: string;
  symbol?: string;
}

export interface ConversionResult {
  from: string;
  to: string;
  amount: number;
  convertedAmount: number;
  rate: number;
  provider: string;
  timestamp: Date;
}

export interface CurrencyProvider {
  name: string;
  getRates(baseCurrency: string): Promise<Record<string, number>>;
  convert(amount: number, from: string, to: string): Promise<ConversionResult>;
  isAvailable(): Promise<boolean>;
}

/**
 * ExchangeRate.host Provider (Primary)
 * - No API key required
 * - 168 currencies
 * - Updates every 24 hours
 * - Free for non-commercial use
 */
class ExchangeRateHostProvider implements CurrencyProvider {
  name = 'ExchangeRate.host';
  private apiUrl = 'https://api.exchangerate.host';
  private cacheService: CacheService;
  private cacheTTL = 30 * 60; // 30 minutes

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async getRates(baseCurrency: string): Promise<Record<string, number>> {
    const cacheKey = `currency:rates:${baseCurrency}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await axios.get(`${this.apiUrl}/latest`, {
      params: { base: baseCurrency },
      timeout: 10000
    });

    const rates = response.data.rates;
    
    // Cache for 30 minutes
    await this.cacheService.set(cacheKey, JSON.stringify(rates), this.cacheTTL);
    
    return rates;
  }

  async convert(amount: number, from: string, to: string): Promise<ConversionResult> {
    const rates = await this.getRates(from);
    const rate = rates[to] || 1;
    
    return {
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      provider: this.name,
      timestamp: new Date()
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      await axios.get(`${this.apiUrl}/latest`, { params: { base: 'USD' }, timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * ExConvert Provider
 * - Unlimited requests/month (free tier)
 * - 145+ currencies
 * - ~60-second updates
 * - Best for heavy traffic
 */
class ExConvertProvider implements CurrencyProvider {
  name = 'ExConvert';
  private apiUrl = 'https://api.exconvert.com';
  private apiKey = process.env.EXCONVERT_API_KEY || '';
  private cacheService: CacheService;
  private cacheTTL = 15 * 60; // 15 minutes

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async getRates(baseCurrency: string): Promise<Record<string, number>> {
    const cacheKey = `currency:exconvert:${baseCurrency}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await axios.get(`${this.apiUrl}/api/latest`, {
      params: {
        base: baseCurrency,
        api_key: this.apiKey
      },
      timeout: 10000
    });

    const rates = response.data.rates || response.data.conversion_rates;
    
    await this.cacheService.set(cacheKey, JSON.stringify(rates), this.cacheTTL);
    
    return rates;
  }

  async convert(amount: number, from: string, to: string): Promise<ConversionResult> {
    const rates = await this.getRates(from);
    const rate = rates[to] || 1;
    
    return {
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      provider: this.name,
      timestamp: new Date()
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      // ExConvert allows limited free access
      await axios.get(`${this.apiUrl}/api/latest`, {
        params: { base: 'USD' },
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * ForexRateAPI Provider
 * - 150+ currencies
 * - Built for e-commerce
 * - Free tier available
 */
class ForexRateAPIProvider implements CurrencyProvider {
  name = 'ForexRateAPI';
  private apiUrl = 'https://api.forexrateapi.com/v1';
  private apiKey = process.env.FOREX_RATE_API_KEY || '';
  private cacheService: CacheService;
  private cacheTTL = 30 * 60; // 30 minutes

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async getRates(baseCurrency: string): Promise<Record<string, number>> {
    const cacheKey = `currency:forex:${baseCurrency}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await axios.get(`${this.apiUrl}/latest`, {
      params: {
        base: baseCurrency,
        api_key: this.apiKey
      },
      timeout: 10000
    });

    const rates = response.data.rates || response.data.conversion_rates;
    
    await this.cacheService.set(cacheKey, JSON.stringify(rates), this.cacheTTL);
    
    return rates;
  }

  async convert(amount: number, from: string, to: string): Promise<ConversionResult> {
    const rates = await this.getRates(from);
    const rate = rates[to] || 1;
    
    return {
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      provider: this.name,
      timestamp: new Date()
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      await axios.get(`${this.apiUrl}/latest`, {
        params: { base: 'USD', api_key: this.apiKey },
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * UniRateAPI Provider (Crypto + Fiat)
 * - 593 currencies + crypto
 * - 30 requests/min free
 * - Updates every 15 minutes
 */
class UniRateAPIProvider implements CurrencyProvider {
  name = 'UniRateAPI';
  private apiUrl = 'https://api.unirateapi.com/api';
  private apiKey = process.env.UNIRATE_API_KEY || '';
  private cacheService: CacheService;
  private cacheTTL = 15 * 60; // 15 minutes

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async getRates(baseCurrency: string): Promise<Record<string, number>> {
    const cacheKey = `currency:unirate:${baseCurrency}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const response = await axios.get(`${this.apiUrl}/rates`, {
      params: {
        base: baseCurrency,
        api_key: this.apiKey
      },
      timeout: 10000
    });

    const rates = response.data.rates;
    
    await this.cacheService.set(cacheKey, JSON.stringify(rates), this.cacheTTL);
    
    return rates;
  }

  async convert(amount: number, from: string, to: string): Promise<ConversionResult> {
    const rates = await this.getRates(from);
    const rate = rates[to] || 1;
    
    return {
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      provider: this.name,
      timestamp: new Date()
    };
  }

  async isAvailable(): Promise<boolean> {
    try {
      // Check if API key exists or free tier works
      await axios.get(`${this.apiUrl}/rates`, {
        params: { base: 'USD' },
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Multi-Provider Currency Service
 * Automatic fallback chain with caching
 */
export class MultiProviderCurrencyService {
  private providers: CurrencyProvider[] = [];
  private cacheService: CacheService;
  private defaultBaseCurrency = 'USD';
  private supportedCurrencies: string[] = [
    'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'AUD', 'CAD', 'CHF', 'KES', 'ZAR',
    'INR', 'BRL', 'MXN', 'SGD', 'HKD', 'KRW', 'SEK', 'NOK', 'DKK', 'NZD',
    'THB', 'IDR', 'MYR', 'PHP', 'VND', 'AED', 'SAR', 'EGP', 'NGN', 'GHS',
    'UGX', 'TZS', 'RWF', 'ETB', 'MAD', 'TND', 'DZD', 'ILS', 'TRY', 'RUB',
    'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'QAR', 'KWD', 'BHD', 'OMR'
  ];

  private currencySymbols: Record<string, string> = {
    'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥', 'CNY': '¥',
    'AUD': 'A$', 'CAD': 'C$', 'CHF': 'CHF', 'KES': 'KSh', 'ZAR': 'R',
    'INR': '₹', 'BRL': 'R$', 'MXN': 'Mex$', 'SGD': 'S$', 'HKD': 'HK$',
    'KRW': '₩', 'SEK': 'kr', 'NOK': 'kr', 'DKK': 'kr', 'NZD': 'NZ$',
    'THB': '฿', 'IDR': 'Rp', 'MYR': 'RM', 'PHP': '₱', 'VND': '₫',
    'AED': 'د.إ', 'SAR': '﷼', 'EGP': 'E£', 'NGN': '₦', 'GHS': 'GH₵',
    'UGX': 'USh', 'TZS': 'TSh', 'RWF': 'FRw', 'ETB': 'Br', 'MAD': 'MAD',
    'TND': 'DT', 'DZD': 'DA', 'ILS': '₪', 'TRY': '₺', 'RUB': '₽',
    'PLN': 'zł', 'CZK': 'Kč', 'HUF': 'Ft', 'RON': 'lei', 'BGN': 'лв',
    'HRK': 'kn', 'QAR': 'QR', 'KWD': 'KD', 'BHD': 'BD', 'OMR': 'OMR'
  };

  private currencyNames: Record<string, string> = {
    'USD': 'US Dollar', 'EUR': 'Euro', 'GBP': 'British Pound', 'JPY': 'Japanese Yen',
    'CNY': 'Chinese Yuan', 'AUD': 'Australian Dollar', 'CAD': 'Canadian Dollar',
    'CHF': 'Swiss Franc', 'KES': 'Kenyan Shilling', 'ZAR': 'South African Rand',
    'INR': 'Indian Rupee', 'BRL': 'Brazilian Real', 'MXN': 'Mexican Peso',
    'SGD': 'Singapore Dollar', 'HKD': 'Hong Kong Dollar', 'KRW': 'South Korean Won',
    'SEK': 'Swedish Krona', 'NOK': 'Norwegian Krone', 'DKK': 'Danish Krone',
    'NZD': 'New Zealand Dollar', 'THB': 'Thai Baht', 'IDR': 'Indonesian Rupiah',
    'MYR': 'Malaysian Ringgit', 'PHP': 'Philippine Peso', 'VND': 'Vietnamese Dong',
    'AED': 'UAE Dirham', 'SAR': 'Saudi Riyal', 'EGP': 'Egyptian Pound',
    'NGN': 'Nigerian Naira', 'GHS': 'Ghanaian Cedi', 'UGX': 'Ugandan Shilling',
    'TZS': 'Tanzanian Shilling', 'RWF': 'Rwandan Franc', 'ETB': 'Ethiopian Birr',
    'MAD': 'Moroccan Dirham', 'TND': 'Tunisian Dinar', 'DZD': 'Algerian Dinar',
    'ILS': 'Israeli Shekel', 'TRY': 'Turkish Lira', 'RUB': 'Russian Ruble',
    'PLN': 'Polish Zloty', 'CZK': 'Czech Koruna', 'HUF': 'Hungarian Forint',
    'RON': 'Romanian Leu', 'BGN': 'Bulgarian Lev', 'HRK': 'Croatian Kuna',
    'QAR': 'Qatari Riyal', 'KWD': 'Kuwaiti Dinar', 'BHD': 'Bahraini Dinar',
    'OMR': 'Omani Rial'
  };

  constructor() {
    this.cacheService = new CacheService();
    this.initializeProviders();
  }

  private initializeProviders() {
    // Add providers in priority order (fallback chain)
    this.providers = [
      new ExchangeRateHostProvider(this.cacheService),  // Primary (no key needed)
      new ExConvertProvider(this.cacheService),         // Unlimited requests
      new ForexRateAPIProvider(this.cacheService),      // E-commerce focused
      new UniRateAPIProvider(this.cacheService)         // Crypto support
    ];
  }

  /**
   * Get exchange rates with automatic fallback
   */
  async getRates(baseCurrency: string = this.defaultBaseCurrency): Promise<Record<string, number>> {
    const cacheKey = `currency:all_rates:${baseCurrency}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    // Try each provider
    for (const provider of this.providers) {
      try {
        if (await provider.isAvailable()) {
          console.log(`[Currency] Using provider: ${provider.name}`);
          const rates = await provider.getRates(baseCurrency);
          
          // Cache for 30 minutes
          await this.cacheService.set(cacheKey, JSON.stringify(rates), 30 * 60);
          
          return rates;
        }
      } catch (error: any) {
        console.error(`[Currency] Provider ${provider.name} failed:`, error.message);
        continue;
      }
    }

    // Fallback to hardcoded rates
    console.warn('[Currency] All providers failed, using fallback rates');
    return this.getFallbackRates();
  }

  /**
   * Convert currency with automatic fallback
   */
  async convert(
    amount: number,
    from: string,
    to: string
  ): Promise<ConversionResult> {
    // Same currency
    if (from === to) {
      return {
        from,
        to,
        amount,
        convertedAmount: amount,
        rate: 1,
        provider: 'direct',
        timestamp: new Date()
      };
    }

    // Try each provider
    for (const provider of this.providers) {
      try {
        if (await provider.isAvailable()) {
          return await provider.convert(amount, from, to);
        }
      } catch (error: any) {
        console.error(`[Currency] Provider ${provider.name} failed:`, error.message);
        continue;
      }
    }

    // Fallback conversion using cached rates
    const rates = await this.getRates(from);
    const rate = rates[to] || 1;
    
    return {
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      provider: 'fallback',
      timestamp: new Date()
    };
  }

  /**
   * Format amount with currency symbol
   */
  formatCurrency(amount: number, currency: string, locale: string = 'en-US'): string {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }).format(amount);
    } catch {
      // Fallback formatting
      const symbol = this.currencySymbols[currency] || currency;
      return `${symbol}${amount.toLocaleString(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      })}`;
    }
  }

  /**
   * Get currency info
   */
  getCurrencyInfo(code: string): { code: string; name: string; symbol: string } {
    return {
      code,
      name: this.currencyNames[code] || code,
      symbol: this.currencySymbols[code] || code
    };
  }

  /**
   * Get all supported currencies
   */
  getSupportedCurrencies(): Array<{ code: string; name: string; symbol: string }> {
    return this.supportedCurrencies.map(code => this.getCurrencyInfo(code));
  }

  /**
   * Get provider health status
   */
  async getProviderStatus(): Promise<Record<string, boolean>> {
    const status: Record<string, boolean> = {};
    
    for (const provider of this.providers) {
      status[provider.name] = await provider.isAvailable();
    }
    
    return status;
  }

  /**
   * Fallback rates (updated periodically)
   */
  private getFallbackRates(): Record<string, number> {
    return {
      'USD': 1.0,
      'EUR': 0.92,
      'GBP': 0.79,
      'JPY': 150.0,
      'CNY': 7.2,
      'AUD': 1.5,
      'CAD': 1.35,
      'CHF': 0.88,
      'KES': 130.0,
      'ZAR': 18.5,
      'INR': 83.0,
      'BRL': 5.0,
      'MXN': 17.0,
      'SGD': 1.35,
      'HKD': 7.8,
      'KRW': 1300.0,
      'SEK': 10.5,
      'NOK': 10.5,
      'DKK': 6.9,
      'NZD': 1.6,
      'THB': 36.0,
      'IDR': 15500.0,
      'MYR': 4.7,
      'PHP': 56.0,
      'VND': 24000.0,
      'AED': 3.67,
      'SAR': 3.75,
      'EGP': 30.9,
      'NGN': 460.0,
      'GHS': 12.5,
      'UGX': 3800.0,
      'TZS': 2500.0,
      'RWF': 1250.0,
      'ETB': 55.0,
      'MAD': 10.0,
      'TND': 3.1,
      'DZD': 135.0,
      'ILS': 3.7,
      'TRY': 32.0,
      'RUB': 92.0,
      'PLN': 4.0,
      'CZK': 23.0,
      'HUF': 355.0,
      'RON': 4.6,
      'BGN': 1.8,
      'HRK': 7.0,
      'QAR': 3.64,
      'KWD': 0.31,
      'BHD': 0.38,
      'OMR': 0.39
    };
  }
}

// Export singleton instance
export const multiProviderCurrencyService = new MultiProviderCurrencyService();