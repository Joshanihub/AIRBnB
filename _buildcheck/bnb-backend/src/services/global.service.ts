import logger from '../utils/logger.js';

export class GlobalService {
  // Mock exchange rates - in production, fetch from an API like Fixer or OpenExchangeRates
  private static exchangeRates: Record<string, number> = {
    'USD': 1.0,
    'EUR': 0.92,
    'GBP': 0.79,
    'KES': 130.0,
    'JPY': 150.0,
    'CNY': 7.2
  };

  /**
   * Converts an amount from one currency to another.
   */
  static convertCurrency(amount: number, from: string, to: string): number {
    const fromRate = this.exchangeRates[from] || 1.0;
    const toRate = this.exchangeRates[to] || 1.0;

    if (from === to) return amount;

    // Convert to USD first then to target
    const amountInUsd = amount / fromRate;
    return Math.round(amountInUsd * toRate);
  }

  static getSupportedCurrencies() {
      return Object.keys(this.exchangeRates).map(code => ({
          code,
          symbol: this.getSymbol(code)
      }));
  }

  private static getSymbol(code: string): string {
      const symbols: Record<string, string> = {
          'USD': '$', 'EUR': '€', 'GBP': '£', 'KES': 'KSh', 'JPY': '¥', 'CNY': '¥'
      };
      return symbols[code] || code;
  }
}
