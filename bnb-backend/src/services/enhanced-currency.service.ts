import { currencyService, CurrencyConversionRequest, CurrencyConversionResponse } from './currency.service';
import { CacheService } from './cache.service';

export interface UserCurrencyPreferences {
  userId: number;
  preferredCurrency: string;
  autoConvert: boolean;
  showOriginal: boolean;
  format: 'compact' | 'full' | 'symbol-only';
  locale: string;
}

export interface EnhancedCurrencyConversionRequest extends CurrencyConversionRequest {
  userId?: string | number;
  showBoth?: boolean; // Show both original and converted currency
  format?: 'compact' | 'full' | 'symbol-only';
  locale?: string;
}

export interface EnhancedCurrencyConversionResponse extends CurrencyConversionResponse {
  originalAmount: number;
  originalCurrency: string;
  convertedAmount: number;
  convertedCurrency: string;
  formattedOriginal?: string;
  formattedConverted?: string;
  exchangeRateDisplay?: string;
  showBothCurrencies: boolean;
  timestamp: Date;
}

export interface MultiCurrencyPricing {
  baseCurrency: string;
  baseAmount: number;
  conversions: Record<string, {
    amount: number;
    formatted: string;
    lastUpdated: Date;
  }>;
}

export interface UserCurrencyPreferences {
  userId: number;
  preferredCurrency: string;
  autoConvert: boolean;
  showOriginal: boolean;
  format: 'compact' | 'full' | 'symbol-only';
  locale: string;
}

class EnhancedCurrencyService {
  private cacheService: CacheService;
  private readonly USER_PREFERENCES_CACHE_TTL = 60 * 60; // 1 hour
  private readonly MULTI_CURRENCY_CACHE_TTL = 15 * 60; // 15 minutes

  constructor() {
    this.cacheService = new CacheService();
  }

  async convertCurrency(request: EnhancedCurrencyConversionRequest): Promise<EnhancedCurrencyConversionResponse> {
    const {
      amount,
      fromCurrency,
      toCurrency,
      userId,
      showBoth = false,
      format = 'full',
      locale
    } = request;

    try {
      // Get user preferences if userId is provided
      let userPrefs: UserCurrencyPreferences | undefined;
      let userLocale = locale || 'en-US';
      if (userId) {
        userPrefs = await this.getUserCurrencyPreferences(Number(userId));
      }

      // Use user preferences or request parameters
      const targetCurrency = userPrefs?.preferredCurrency || toCurrency;
      const shouldShowBoth = userPrefs?.showOriginal || showBoth;
      const userFormat = userPrefs?.format || format;
      userLocale = userPrefs?.locale || locale || 'en-US';

      // Perform the base conversion
      const baseConversion = await currencyService.convertCurrency({
        amount,
        fromCurrency,
        toCurrency: targetCurrency
      });

      // Format currencies
      const formattedOriginal = await currencyService.formatCurrency(amount, fromCurrency, userLocale);
      const formattedConverted = await currencyService.formatCurrency(
        baseConversion.convertedAmount,
        targetCurrency,
        userLocale
      );

      // Create exchange rate display
      const exchangeRateDisplay = this.formatExchangeRate(baseConversion.rate, fromCurrency, targetCurrency);

      return {
        ...baseConversion,
        originalAmount: amount,
        originalCurrency: fromCurrency,
        convertedAmount: baseConversion.convertedAmount,
        convertedCurrency: targetCurrency,
        formattedOriginal,
        formattedConverted,
        exchangeRateDisplay,
        showBothCurrencies: shouldShowBoth,
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('Enhanced currency conversion error:', error);
      throw error;
    }
  }

  async convertForUser(
    amount: number,
    fromCurrency: string,
    userId: number,
    options?: Partial<EnhancedCurrencyConversionRequest>
  ): Promise<EnhancedCurrencyConversionResponse> {
    const userPrefs = await this.getUserCurrencyPreferences(userId);
    
    return this.convertCurrency({
      amount,
      fromCurrency,
      toCurrency: userPrefs.preferredCurrency,
      userId: userId.toString(),
      showBoth: userPrefs.showOriginal,
      format: userPrefs.format,
      locale: userPrefs.locale,
      ...options
    });
  }

  async convertBatchForUser(
    requests: Array<{
      amount: number;
      fromCurrency: string;
    }>,
    userId: number,
    options?: Partial<EnhancedCurrencyConversionRequest>
  ): Promise<EnhancedCurrencyConversionResponse[]> {
    const userPrefs = await this.getUserCurrencyPreferences(userId);
    
    const enhancedRequests: EnhancedCurrencyConversionRequest[] = requests.map(req => ({
      ...req,
      toCurrency: userPrefs.preferredCurrency,
      userId: userId.toString(),
      showBoth: userPrefs.showOriginal,
      format: userPrefs.format,
      locale: userPrefs.locale,
      ...options
    }));

    return this.convertBatch(enhancedRequests);
  }

  async convertBatch(requests: EnhancedCurrencyConversionRequest[]): Promise<EnhancedCurrencyConversionResponse[]> {
    const results: EnhancedCurrencyConversionResponse[] = [];
    
    // Process in parallel batches
    for (let i = 0; i < requests.length; i += 10) {
      const batch = requests.slice(i, i + 10);
      const batchPromises = batch.map(request => this.convertCurrency(request));
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('Batch enhanced currency conversion error:', error);
        // Add fallback results
        batch.forEach(request => {
          results.push({
            amount: request.amount,
            fromCurrency: request.fromCurrency,
            toCurrency: request.toCurrency,
            rate: 1,
            originalAmount: request.amount,
            originalCurrency: request.fromCurrency,
            convertedAmount: request.amount,
            convertedCurrency: request.toCurrency,
            showBothCurrencies: false,
            timestamp: new Date()
          });
        });
      }
    }
    
    return results;
  }

  async formatPriceDisplay(
    amount: number,
    fromCurrency: string,
    userId?: number,
    options?: {
      showOriginal?: boolean;
      format?: 'compact' | 'full' | 'symbol-only';
      locale?: string;
    }
  ): Promise<string> {
    if (!userId) {
      // No user provided, just format in original currency
      return await currencyService.formatCurrency(amount, fromCurrency, options?.locale);
    }

    const userPrefs = await this.getUserCurrencyPreferences(userId);
    
    if (!userPrefs.autoConvert || userPrefs.preferredCurrency === fromCurrency) {
      // User doesn't want conversion or currency is the same
      return await currencyService.formatCurrency(amount, fromCurrency, userPrefs.locale);
    }

    const conversion = await this.convertForUser(amount, fromCurrency, userId, options);

    if (userPrefs.showOriginal || options?.showOriginal) {
      // Show both currencies
      return `${conversion.formattedOriginal || conversion.formattedOriginal} (≈ ${conversion.formattedConverted})`;
    } else {
      // Show only converted currency
      return conversion.formattedConverted || '';
    }
  }

  async createMultiCurrencyPricing(
    baseAmount: number,
    baseCurrency: string,
    targetCurrencies: string[]
  ): Promise<MultiCurrencyPricing> {
    const conversions: Record<string, any> = {};
    const lastUpdated = new Date();

    // Convert to all target currencies
    const conversionPromises = targetCurrencies.map(async (currency) => {
      try {
        const conversion = await currencyService.convertCurrency({
          amount: baseAmount,
          fromCurrency: baseCurrency,
          toCurrency: currency
        });

        const formatted = await currencyService.formatCurrency(
          conversion.convertedAmount,
          currency,
          'en-US' // Default locale for multi-currency display
        );

        conversions[currency] = {
          amount: conversion.convertedAmount,
          formatted,
          lastUpdated
        };
      } catch (error) {
        console.error(`Failed to convert to ${currency}:`, error);
        // Add fallback
        conversions[currency] = {
          amount: baseAmount,
          formatted: `${currency} ${baseAmount.toFixed(2)}`,
          lastUpdated
        };
      }
    });

    await Promise.all(conversionPromises);

    return {
      baseCurrency,
      baseAmount,
      conversions
    };
  }

  async getUserCurrencyPreferences(userId: number): Promise<UserCurrencyPreferences> {
    const cacheKey = `user:currency:preferences:${userId}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    // Default preferences - in a real implementation, this would come from the database
    const defaultPrefs: UserCurrencyPreferences = {
      userId,
      preferredCurrency: 'USD',
      autoConvert: true,
      showOriginal: true,
      format: 'full',
      locale: 'en-US'
    };

    // Cache the preferences
    await this.cacheService.set(cacheKey, JSON.stringify(defaultPrefs), this.USER_PREFERENCES_CACHE_TTL);

    return defaultPrefs;
  }

  async updateUserCurrencyPreferences(
    userId: number,
    preferences: Partial<UserCurrencyPreferences>
  ): Promise<UserCurrencyPreferences> {
    const currentPrefs = await this.getUserCurrencyPreferences(userId);
    const updatedPrefs: UserCurrencyPreferences = {
      ...currentPrefs,
      ...preferences,
      userId
    };

    // Update cache
    const cacheKey = `user:currency:preferences:${userId}`;
    await this.cacheService.set(cacheKey, JSON.stringify(updatedPrefs), this.USER_PREFERENCES_CACHE_TTL);

    // In a real implementation, this would also update the database
    // await this.userRepository.update(userId, { currency_preferences: updatedPrefs });

    return updatedPrefs;
  }

  async detectUserCurrency(ipAddress?: string, userAgent?: string): Promise<string> {
    // In a real implementation, this would use a geolocation service
    // For now, return USD as default
    return 'USD';
  }

  private formatExchangeRate(rate: number, fromCurrency: string, toCurrency: string): string {
    return `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}`;
  }

  async getHistoricalRates(
    fromCurrency: string,
    toCurrency: string,
    days: number = 30
  ): Promise<Array<{ date: string; rate: number }>> {
    // This would typically call a historical rates API
    // For now, return mock data
    const mockData: Array<{ date: string; rate: number }> = [];
    const currentRate = await currencyService.getExchangeRate(fromCurrency, toCurrency);
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Add some variation to the rate
      const variation = (Math.random() - 0.5) * 0.1;
      const rate = currentRate * (1 + variation);
      
      mockData.push({
        date: date.toISOString().split('T')[0],
        rate: parseFloat(rate.toFixed(6))
      });
    }
    
    return mockData;
  }

  async refreshExchangeRates(): Promise<void> {
    await currencyService.refreshRates();
  }

  async getCurrencyConversionStats(userId?: number): Promise<{
    totalConversions: number;
    mostUsedCurrencies: Array<{ currency: string; count: number }>;
    averageConversionAmount: number;
  }> {
    // This would typically query a database for accurate stats
    // For now, return mock data
    return {
      totalConversions: 0,
      mostUsedCurrencies: [],
      averageConversionAmount: 0
    };
  }

  // Method to handle zero-price listings
  async formatZeroPrice(currency: string, locale?: string): Promise<string> {
    return await currencyService.formatCurrency(0, currency, locale);
  }

  // Method to handle mixed currency listings
  async normalizeMixedCurrencyPrices(
    prices: Array<{ amount: number; currency: string }>,
    targetCurrency: string
  ): Promise<Array<{ amount: number; currency: string; originalAmount: number; originalCurrency: string }>> {
    const normalizedPrices = [];

    for (const price of prices) {
      if (price.currency === targetCurrency) {
        normalizedPrices.push({
          amount: price.amount,
          currency: targetCurrency,
          originalAmount: price.amount,
          originalCurrency: price.currency
        });
      } else {
        try {
          const conversion = await currencyService.convertCurrency({
            amount: price.amount,
            fromCurrency: price.currency,
            toCurrency: targetCurrency
          });

          normalizedPrices.push({
            amount: conversion.convertedAmount,
            currency: targetCurrency,
            originalAmount: price.amount,
            originalCurrency: price.currency
          });
        } catch (error) {
          console.error(`Failed to convert ${price.amount} ${price.currency} to ${targetCurrency}:`, error);
          // Keep original if conversion fails
          normalizedPrices.push({
            amount: price.amount,
            currency: price.currency,
            originalAmount: price.amount,
            originalCurrency: price.currency
          });
        }
      }
    }

    return normalizedPrices;
  }
}

export const enhancedCurrencyService = new EnhancedCurrencyService();
