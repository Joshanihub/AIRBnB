import axios from 'axios';
import { CacheService } from './cache.service';

export interface CurrencyConversionRequest {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
}

export interface CurrencyConversionResponse {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  convertedAmount: number;
  timestamp: Date;
}

export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  decimalPlaces: number;
}

export interface ExchangeRateResponse {
  rates: Record<string, number>;
  base: string;
  timestamp: number;
}

class CurrencyService {
  private cacheService: CacheService;
  private readonly API_BASE_URL = 'https://api.exchangerate.host/latest';
  private readonly CACHE_TTL = 15 * 60; // 15 minutes
  private readonly FALLBACK_CACHE_TTL = 60 * 60; // 1 hour for fallback rates

  constructor() {
    this.cacheService = new CacheService();
  }

  private getCacheKey(fromCurrency: string, toCurrency: string): string {
    return `currency:rate:${fromCurrency}:${toCurrency}`;
  }

  private async getExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRateResponse> {
    try {
      const cacheKey = `currency:rates:${baseCurrency}`;
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const response = await axios.get(`${this.API_BASE_URL}`, {
        params: {
          base: baseCurrency,
          places: 6 // More precision for better accuracy
        },
        timeout: 10000
      });

      const rates: ExchangeRateResponse = {
        rates: response.data.rates,
        base: response.data.base || baseCurrency,
        timestamp: Date.now()
      };

      // Cache the rates
      await this.cacheService.set(cacheKey, JSON.stringify(rates), this.CACHE_TTL);

      return rates;

    } catch (error: any) {
      console.error('Failed to fetch exchange rates:', error);
      
      // Return fallback rates if API fails
      return this.getFallbackRates(baseCurrency);
    }
  }

  private getFallbackRates(baseCurrency: string): ExchangeRateResponse {
    const fallbackRates: Record<string, Record<string, number>> = {
      USD: {
        EUR: 0.92,
        GBP: 0.79,
        JPY: 149.50,
        CAD: 1.36,
        AUD: 1.52,
        CHF: 0.88,
        CNY: 7.24,
        INR: 83.12,
        KES: 147.50,
        NGN: 785.50,
        ZAR: 18.95,
        BRL: 4.97,
        MXN: 17.15,
        SGD: 1.34,
        HKD: 7.82,
        SEK: 10.65,
        NOK: 10.75,
        DKK: 6.88,
        PLN: 3.99
      },
      EUR: {
        USD: 1.09,
        GBP: 0.86,
        JPY: 162.89,
        CAD: 1.48,
        AUD: 1.66,
        CHF: 0.96,
        CNY: 7.89,
        INR: 90.57,
        KES: 160.76,
        NGN: 856.00,
        ZAR: 20.65,
        BRL: 5.42,
        MXN: 18.69,
        SGD: 1.46,
        HKD: 8.53,
        SEK: 11.61,
        NOK: 11.71,
        DKK: 7.49,
        PLN: 4.35
      }
    };

    const rates = fallbackRates[baseCurrency] || fallbackRates.USD;
    
    return {
      rates,
      base: baseCurrency,
      timestamp: Date.now()
    };
  }

  async convertCurrency(request: CurrencyConversionRequest): Promise<CurrencyConversionResponse> {
    try {
      // Validate input
      if (request.amount <= 0) {
        throw new Error('Amount must be greater than 0');
      }

      if (request.fromCurrency === request.toCurrency) {
        return {
          amount: request.amount,
          fromCurrency: request.fromCurrency,
          toCurrency: request.toCurrency,
          rate: 1,
          convertedAmount: request.amount,
          timestamp: new Date()
        };
      }

      // Check cache first
      const cacheKey = this.getCacheKey(request.fromCurrency, request.toCurrency);
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        const cachedRate = JSON.parse(cached);
        return {
          amount: request.amount,
          fromCurrency: request.fromCurrency,
          toCurrency: request.toCurrency,
          rate: cachedRate.rate,
          convertedAmount: request.amount * cachedRate.rate,
          timestamp: new Date(cachedRate.timestamp)
        };
      }

      // Get exchange rates
      const rates = await this.getExchangeRates(request.fromCurrency);
      const rate = rates.rates[request.toCurrency];

      if (!rate) {
        throw new Error(`Exchange rate not available for ${request.fromCurrency} to ${request.toCurrency}`);
      }

      const convertedAmount = request.amount * rate;

      const result: CurrencyConversionResponse = {
        amount: request.amount,
        fromCurrency: request.fromCurrency,
        toCurrency: request.toCurrency,
        rate,
        convertedAmount,
        timestamp: new Date()
      };

      // Cache the conversion
      await this.cacheService.set(cacheKey, JSON.stringify({
        rate,
        timestamp: result.timestamp
      }), this.CACHE_TTL);

      return result;

    } catch (error: any) {
      console.error('Currency conversion error:', error);
      throw new Error('Currency conversion service temporarily unavailable.');
    }
  }

  async getSupportedCurrencies(): Promise<CurrencyInfo[]> {
    try {
      const cacheKey = 'currency:supported';
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const currencies: CurrencyInfo[] = [
        { code: 'USD', name: 'US Dollar', symbol: '$', decimalPlaces: 2 },
        { code: 'EUR', name: 'Euro', symbol: '€', decimalPlaces: 2 },
        { code: 'GBP', name: 'British Pound', symbol: '£', decimalPlaces: 2 },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥', decimalPlaces: 0 },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', decimalPlaces: 2 },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimalPlaces: 2 },
        { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', decimalPlaces: 2 },
        { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', decimalPlaces: 2 },
        { code: 'INR', name: 'Indian Rupee', symbol: '₹', decimalPlaces: 2 },
        { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', decimalPlaces: 2 },
        { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', decimalPlaces: 2 },
        { code: 'ZAR', name: 'South African Rand', symbol: 'R', decimalPlaces: 2 },
        { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', decimalPlaces: 2 },
        { code: 'MXN', name: 'Mexican Peso', symbol: '$', decimalPlaces: 2 },
        { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimalPlaces: 2 },
        { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', decimalPlaces: 2 },
        { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', decimalPlaces: 2 },
        { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', decimalPlaces: 2 },
        { code: 'DKK', name: 'Danish Krone', symbol: 'kr', decimalPlaces: 2 },
        { code: 'PLN', name: 'Polish Złoty', symbol: 'zł', decimalPlaces: 2 }
      ];

      // Cache for 7 days
      await this.cacheService.set(cacheKey, JSON.stringify(currencies), 7 * 24 * 60 * 60);

      return currencies;

    } catch (error: any) {
      console.error('Failed to fetch supported currencies:', error);
      throw new Error('Failed to fetch supported currencies.');
    }
  }

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
      return 1;
    }

    try {
      const conversion = await this.convertCurrency({
        amount: 1,
        fromCurrency,
        toCurrency
      });

      return conversion.rate;

    } catch (error: any) {
      console.error('Failed to get exchange rate:', error);
      throw error;
    }
  }

  async convertBatch(requests: CurrencyConversionRequest[]): Promise<CurrencyConversionResponse[]> {
    const results: CurrencyConversionResponse[] = [];
    
    // Process in parallel batches
    for (let i = 0; i < requests.length; i += 10) {
      const batch = requests.slice(i, i + 10);
      const batchPromises = batch.map(request => this.convertCurrency(request));
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('Batch currency conversion error:', error);
        // Add partial results or skip failed conversions
        batch.forEach(request => {
          results.push({
            amount: request.amount,
            fromCurrency: request.fromCurrency,
            toCurrency: request.toCurrency,
            rate: 1,
            convertedAmount: request.amount,
            timestamp: new Date()
          });
        });
      }
    }
    
    return results;
  }

  async formatCurrency(amount: number, currencyCode: string, locale?: string): Promise<string> {
    try {
      const currencies = await this.getSupportedCurrencies();
      const currency = currencies.find(c => c.code === currencyCode);
      
      if (!currency) {
        throw new Error(`Currency ${currencyCode} not supported`);
      }

      const formatter = new Intl.NumberFormat(locale || 'en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currency.decimalPlaces,
        maximumFractionDigits: currency.decimalPlaces
      });

      return formatter.format(amount);

    } catch (error: any) {
      console.error('Currency formatting error:', error);
      // Fallback formatting
      return `${currencyCode} ${amount.toFixed(2)}`;
    }
  }

  async refreshRates(): Promise<void> {
    try {
      // Clear cache to force refresh on next request
      const keys = ['currency:rates:USD', 'currency:rates:EUR', 'currency:supported'];
      
      await Promise.all(keys.map(key => this.cacheService.del(key)));
      
      console.log('Currency rates cache cleared successfully');
    } catch (error: any) {
      console.error('Failed to refresh currency rates:', error);
    }
  }
}

export const currencyService = new CurrencyService();
