import { Request, Response } from 'express';
import { currencyService, CurrencyConversionRequest } from '../services/currency.service';
import { z } from 'zod';

// Validation schemas
const convertRequestSchema = z.object({
  amount: z.number().positive().max(999999999),
  fromCurrency: z.string().min(3).max(3),
  toCurrency: z.string().min(3).max(3)
});

const convertBatchRequestSchema = z.object({
  requests: z.array(convertRequestSchema).max(20) // Max 20 conversions per batch
});

const formatCurrencyRequestSchema = z.object({
  amount: z.number().positive().max(999999999),
  currencyCode: z.string().min(3).max(3),
  locale: z.string().optional()
});

const exchangeRateRequestSchema = z.object({
  fromCurrency: z.string().min(3).max(3),
  toCurrency: z.string().min(3).max(3)
});

class CurrencyController {
  async convertCurrency(req: Request, res: Response) {
    try {
      const validated = convertRequestSchema.parse(req.body);
      
      const result = await currencyService.convertCurrency(validated);
      
      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Currency conversion controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Currency conversion failed'
      });
    }
  }

  async convertBatch(req: Request, res: Response) {
    try {
      const validated = convertBatchRequestSchema.parse(req.body);
      
      const results = await currencyService.convertBatch(validated.requests);
      
      res.json({
        success: true,
        data: results
      });
    } catch (error: any) {
      console.error('Batch currency conversion controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Batch currency conversion failed'
      });
    }
  }

  async getSupportedCurrencies(req: Request, res: Response) {
    try {
      const currencies = await currencyService.getSupportedCurrencies();
      
      res.json({
        success: true,
        data: currencies
      });
    } catch (error: any) {
      console.error('Get supported currencies controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch supported currencies'
      });
    }
  }

  async getExchangeRate(req: Request, res: Response) {
    try {
      const { fromCurrency, toCurrency } = exchangeRateRequestSchema.parse(req.query);
      
      const rate = await currencyService.getExchangeRate(fromCurrency, toCurrency);
      
      res.json({
        success: true,
        data: {
          fromCurrency,
          toCurrency,
          rate,
          timestamp: new Date()
        }
      });
    } catch (error: any) {
      console.error('Get exchange rate controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch exchange rate'
      });
    }
  }

  async formatCurrency(req: Request, res: Response) {
    try {
      const validated = formatCurrencyRequestSchema.parse(req.body);
      
      const formattedAmount = await currencyService.formatCurrency(
        validated.amount,
        validated.currencyCode,
        validated.locale
      );
      
      res.json({
        success: true,
        data: {
          amount: validated.amount,
          currencyCode: validated.currencyCode,
          locale: validated.locale || 'en-US',
          formattedAmount
        }
      });
    } catch (error: any) {
      console.error('Currency formatting controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Currency formatting failed'
      });
    }
  }

  async refreshRates(req: Request, res: Response) {
    try {
      await currencyService.refreshRates();
      
      res.json({
        success: true,
        message: 'Currency rates cache cleared successfully'
      });
    } catch (error: any) {
      console.error('Refresh currency rates controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to refresh currency rates'
      });
    }
  }

  async getCurrencyStats(req: Request, res: Response) {
    try {
      // This would typically fetch from a database or cache
      // For now, return mock stats
      const stats = {
        totalConversions: 0,
        currenciesSupported: 168,
        averageResponseTime: '45ms',
        cacheHitRate: '92%',
        lastUpdated: new Date(),
        popularPairs: [
          { from: 'USD', to: 'EUR', percentage: 35 },
          { from: 'USD', to: 'GBP', percentage: 25 },
          { from: 'EUR', to: 'GBP', percentage: 15 },
          { from: 'USD', to: 'JPY', percentage: 10 },
          { from: 'GBP', to: 'EUR', percentage: 15 }
        ]
      };
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Get currency stats controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch currency stats'
      });
    }
  }

  async getHistoricalRates(req: Request, res: Response) {
    try {
      const { fromCurrency, toCurrency, period } = req.query;
      
      // Validate required parameters
      if (!fromCurrency || !toCurrency) {
        return res.status(400).json({
          success: false,
          error: 'fromCurrency and toCurrency are required'
        });
      }

      // This would typically fetch from a database or external API
      // For now, return mock historical data
      const mockHistoricalData = [];
      const days = parseInt(period as string) || 7;
      const baseRate = 1.2; // Mock base rate
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        mockHistoricalData.push({
          date: date.toISOString().split('T')[0],
          rate: baseRate + (Math.random() - 0.5) * 0.1, // Add some variation
          volume: Math.floor(Math.random() * 1000000) + 500000
        });
      }
      
      res.json({
        success: true,
        data: {
          fromCurrency,
          toCurrency,
          period: `${days} days`,
          rates: mockHistoricalData
        }
      });
    } catch (error: any) {
      console.error('Get historical rates controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch historical rates'
      });
    }
  }
}

export const currencyController = new CurrencyController();
