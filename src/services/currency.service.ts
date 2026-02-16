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

class CurrencyService {
  private readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  private getCacheKey(fromCurrency: string, toCurrency: string): string {
    return `currency:rate:${fromCurrency}:${toCurrency}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() > cached.timestamp + cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private setCache(key: string, data: any, ttl: number = 900000): void { // 15 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  async convertCurrency(request: CurrencyConversionRequest): Promise<CurrencyConversionResponse> {
    try {
      // Check cache first
      const cacheKey = this.getCacheKey(request.fromCurrency, request.toCurrency);
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return {
          ...cached,
          timestamp: new Date(cached.timestamp)
        };
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/convert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Currency conversion failed');
      }

      const result = await response.json();
      
      // Cache the result
      this.setCache(cacheKey, result.data, 900000); // 15 minutes

      return result.data;
    } catch (error: any) {
      console.error('Currency conversion service error:', error);
      throw error;
    }
  }

  async convertBatch(requests: CurrencyConversionRequest[]): Promise<CurrencyConversionResponse[]> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/convert/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Batch currency conversion failed');
      }

      const result = await response.json();
      return result.data;
    } catch (error: any) {
      console.error('Batch currency conversion service error:', error);
      throw error;
    }
  }

  async getSupportedCurrencies(): Promise<CurrencyInfo[]> {
    try {
      const cacheKey = 'currency:supported';
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/currencies`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch supported currencies');
      }

      const result = await response.json();
      
      // Cache for 7 days
      this.setCache(cacheKey, result.data, 604800000);

      return result.data;
    } catch (error: any) {
      console.error('Get supported currencies error:', error);
      throw error;
    }
  }

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    try {
      if (fromCurrency === toCurrency) {
        return 1;
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/exchange-rate?fromCurrency=${fromCurrency}&toCurrency=${toCurrency}`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch exchange rate');
      }

      const result = await response.json();
      return result.data.rate;
    } catch (error: any) {
      console.error('Get exchange rate error:', error);
      throw error;
    }
  }

  async formatCurrency(amount: number, currencyCode: string, locale?: string): Promise<string> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/format`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount, currencyCode, locale }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Currency formatting failed');
      }

      const result = await response.json();
      return result.data.formattedAmount;
    } catch (error: any) {
      console.error('Currency formatting error:', error);
      // Fallback formatting
      return `${currencyCode} ${amount.toFixed(2)}`;
    }
  }

  async getHistoricalRates(fromCurrency: string, toCurrency: string, period: number = 7): Promise<any[]> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/api/v1/currency/historical?fromCurrency=${fromCurrency}&toCurrency=${toCurrency}&period=${period}`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch historical rates');
      }

      const result = await response.json();
      return result.data.rates;
    } catch (error: any) {
      console.error('Get historical rates error:', error);
      throw error;
    }
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size;
  }

  // Utility method to get user's preferred currency
  getUserPreferredCurrency(): string {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('preferredCurrency') || 'USD';
    }
    return 'USD';
  }

  // Utility method to set user's preferred currency
  setUserPreferredCurrency(currencyCode: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferredCurrency', currencyCode);
    }
  }

  // Utility method to convert amount to user's preferred currency
  async convertToUserCurrency(amount: number, fromCurrency: string): Promise<CurrencyConversionResponse> {
    const userCurrency = this.getUserPreferredCurrency();
    return this.convertCurrency({
      amount,
      fromCurrency,
      toCurrency: userCurrency
    });
  }

  // Utility method to format amount in user's preferred currency
  async formatForUser(amount: number, fromCurrency: string, locale?: string): Promise<string> {
    const userCurrency = this.getUserPreferredCurrency();
    const converted = await this.convertToUserCurrency(amount, fromCurrency);
    return this.formatCurrency(converted.convertedAmount, userCurrency, locale);
  }
}

export const currencyService = new CurrencyService();
