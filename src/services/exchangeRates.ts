// Real-time exchange rates service
import axios from 'axios';

// Exchange rate API endpoints (fallback options)
const EXCHANGE_RATE_APIS = {
  primary: 'https://api.exchangerate.host/latest',
  fallback1: 'https://api.frankfurter.app/latest',
  fallback2: 'https://open.er-api.com/v6/latest/USD'
};

interface ExchangeRateResponse {
  rates: Record<string, number>;
  base: string;
  date: string;
}

interface FrankfurterResponse {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

interface OpenApiResponse {
  result: string;
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base: string;
  rates: Record<string, number>;
}

class ExchangeRateService {
  private cache: Map<string, { rates: Record<string, number>; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 60 * 60 * 1000; // 1 hour
  private readonly CACHE_KEY = 'exchange_rates';

  constructor() {
    this.loadCacheFromStorage();
  }

  private loadCacheFromStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(this.CACHE_KEY);
        if (cached) {
          const { rates, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < this.CACHE_DURATION) {
            this.cache.set(this.CACHE_KEY, { rates, timestamp });
          }
        }
      } catch (error) {
        console.warn('Failed to load exchange rates from cache:', error);
      }
    }
  }

  private saveCacheToStorage(rates: Record<string, number>): void {
    if (typeof window !== 'undefined') {
      try {
        const data = {
          rates,
          timestamp: Date.now()
        };
        localStorage.setItem(this.CACHE_KEY, JSON.stringify(data));
        this.cache.set(this.CACHE_KEY, data);
      } catch (error) {
        console.warn('Failed to save exchange rates to cache:', error);
      }
    }
  }

  private async fetchFromPrimaryAPI(): Promise<Record<string, number>> {
    try {
      const response = await axios.get<ExchangeRateResponse>(EXCHANGE_RATE_APIS.primary, {
        timeout: 5000,
        params: {
          base: 'USD',
          symbols: 'USD,EUR,GBP,JPY,CNY,KES,AUD,BRL,BGN,CAD,CLP,COP,CRC,CZK,DKK,EGP,AED,GHS,HKD,HUF,INR,IDR,ILS,KZT,MYR,MXN,MAD,TWD,NZD,NOK,PEN,PHP,PLN,QAR,RON,SAR,SGD,ZAR,KRW,SEK,CHF,THB,TRY,UGX,UAH,UYU,VND'
        }
      });
      return response.data.rates;
    } catch (error) {
      console.warn('Primary exchange rate API failed:', error);
      throw error;
    }
  }

  private async fetchFromFallbackAPI1(): Promise<Record<string, number>> {
    try {
      const response = await axios.get<FrankfurterResponse>(EXCHANGE_RATE_APIS.fallback1, {
        timeout: 5000
      });
      return response.data.rates;
    } catch (error) {
      console.warn('Fallback API 1 failed:', error);
      throw error;
    }
  }

  private async fetchFromFallbackAPI2(): Promise<Record<string, number>> {
    try {
      const response = await axios.get<OpenApiResponse>(EXCHANGE_RATE_APIS.fallback2, {
        timeout: 5000
      });
      return response.data.rates;
    } catch (error) {
      console.warn('Fallback API 2 failed:', error);
      throw error;
    }
  }

  async getExchangeRates(): Promise<Record<string, number>> {
    // Check cache first
    const cached = this.cache.get(this.CACHE_KEY);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.rates;
    }

    // Try APIs in order with fallbacks
    try {
      const rates = await this.fetchFromPrimaryAPI();
      this.saveCacheToStorage(rates);
      return rates;
    } catch (primaryError) {
      try {
        const rates = await this.fetchFromFallbackAPI1();
        this.saveCacheToStorage(rates);
        return rates;
      } catch (fallback1Error) {
        try {
          const rates = await this.fetchFromFallbackAPI2();
          this.saveCacheToStorage(rates);
          return rates;
        } catch (fallback2Error) {
          console.error('All exchange rate APIs failed:', {
            primary: primaryError,
            fallback1: fallback1Error,
            fallback2: fallback2Error
          });
          
          // Return cached rates if available, even if expired
          if (cached) {
            console.warn('Using expired cached exchange rates as fallback');
            return cached.rates;
          }
          
          // Return default rates as last resort
          return this.getDefaultRates();
        }
      }
    }
  }

  private getDefaultRates(): Record<string, number> {
    return {
      'USD': 1.0,
      'EUR': 0.92,
      'GBP': 0.79,
      'JPY': 150.0,
      'CNY': 7.2,
      'KES': 130.0,
      'AUD': 1.5,
      'BRL': 5.0,
      'BGN': 1.8,
      'CAD': 1.35,
      'CLP': 950,
      'COP': 4000,
      'CRC': 520,
      'CZK': 23,
      'DKK': 6.8,
      'EGP': 30,
      'AED': 3.67,
      'GHS': 12,
      'HKD': 7.8,
      'HUF': 350,
      'INR': 83,
      'IDR': 15000,
      'ILS': 3.7,
      'KZT': 450,
      'MYR': 4.6,
      'MXN': 17.0,
      'MAD': 9.8,
      'TWD': 31.0,
      'NZD': 1.6,
      'NOK': 10.5,
      'PEN': 3.7,
      'PHP': 56,
      'PLN': 4.0,
      'QAR': 3.64,
      'RON': 4.6,
      'SAR': 3.75,
      'SGD': 1.35,
      'ZAR': 18.5,
      'KRW': 1300,
      'SEK': 10.5,
      'CHF': 0.88,
      'THB': 36,
      'TRY': 32,
      'UGX': 3700,
      'UAH': 39,
      'UYU': 38,
      'VND': 24000
    };
  }

  async convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const rates = await this.getExchangeRates();
    const fromRate = rates[fromCurrency] || 1.0;
    const toRate = rates[toCurrency] || 1.0;
    
    // Convert from source currency to USD, then to target currency
    const usdAmount = amount / fromRate;
    return usdAmount * toRate;
  }

  clearCache(): void {
    this.cache.delete(this.CACHE_KEY);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.CACHE_KEY);
    }
  }

  isCacheExpired(): boolean {
    const cached = this.cache.get(this.CACHE_KEY);
    if (!cached) return true;
    return Date.now() - cached.timestamp >= this.CACHE_DURATION;
  }

  getCacheInfo(): { exists: boolean; age: number; isExpired: boolean } | null {
    const cached = this.cache.get(this.CACHE_KEY);
    if (!cached) return null;
    
    const age = Date.now() - cached.timestamp;
    return {
      exists: true,
      age,
      isExpired: age >= this.CACHE_DURATION
    };
  }
}

export const exchangeRateService = new ExchangeRateService();
export default exchangeRateService;
