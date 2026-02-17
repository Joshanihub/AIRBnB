import { Request, Response } from 'express';
import { enhancedTranslationService, EnhancedTranslationRequest } from '../services/enhanced-translation.service';
import { enhancedCurrencyService, EnhancedCurrencyConversionRequest } from '../services/enhanced-currency.service';
import { protectedContentService } from '../services/protected-content.service';
import { z } from 'zod';

// Validation schemas
const translationRequestSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  targetLanguage: z.string().min(2, 'Target language is required'),
  sourceLanguage: z.string().optional(),
  respectProtectedContent: z.boolean().optional().default(true),
  context: z.enum(['listing', 'ui', 'messaging', 'admin']).optional(),
});

const batchTranslationRequestSchema = z.object({
  requests: z.array(translationRequestSchema).max(10, 'Maximum 10 translations per batch')
});

const currencyConversionRequestSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  fromCurrency: z.string().length(3, 'Currency must be 3 characters'),
  toCurrency: z.string().length(3, 'Currency must be 3 characters'),
  showBoth: z.boolean().optional().default(false),
  format: z.enum(['compact', 'full', 'symbol-only']).optional().default('full'),
  locale: z.string().optional(),
});

const batchCurrencyConversionRequestSchema = z.object({
  requests: z.array(currencyConversionRequestSchema).max(10, 'Maximum 10 conversions per batch')
});

const userCurrencyPreferencesSchema = z.object({
  preferredCurrency: z.string().length(3, 'Default currency must be 3 characters'),
  autoConvert: z.boolean().optional().default(true),
  showOriginal: z.boolean().optional().default(true),
  format: z.enum(['compact', 'full', 'symbol-only']).optional().default('full'),
  locale: z.string().optional().default('en-US'),
});

class EnhancedI18nController {
  // Translation endpoints
  async translate(req: Request, res: Response) {
    try {
      const validatedData = translationRequestSchema.parse(req.body);
      const userId = req.user?.id?.toString();

      const result = await enhancedTranslationService.translate({
        ...validatedData,
        userId
      });

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Translation error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Translation failed'
      });
    }
  }

  async translateBatch(req: Request, res: Response) {
    try {
      const { requests } = batchTranslationRequestSchema.parse(req.body);
      const userId = req.user?.id?.toString();

      const results = await enhancedTranslationService.translateBatch(
        requests.map(req => ({ ...req, userId }))
      );

      res.json({
        success: true,
        data: results
      });
    } catch (error: any) {
      console.error('Batch translation error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Batch translation failed'
      });
    }
  }

  async translateListing(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { targetLanguage } = req.body;
      const userId = req.user?.id?.toString();

      if (!targetLanguage) {
        return res.status(400).json({
          success: false,
          error: 'Target language is required'
        });
      }

      // In a real implementation, fetch the listing from database
      const mockListing = {
        title: 'Amazing Safari Experience',
        description: 'Experience the thrill of a lifetime with our guided safari tours through pristine wilderness.',
        aboutSpace: 'Our experienced guides will take you through the best wildlife viewing spots.',
        category: 'experience',
        tags: ['safari', 'wildlife', 'adventure']
      };

      const result = await enhancedTranslationService.translateListing(
        mockListing,
        targetLanguage,
        userId
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Listing translation error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Listing translation failed'
      });
    }
  }

  async detectLanguage(req: Request, res: Response) {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({
          success: false,
          error: 'Text is required'
        });
      }

      const result = await enhancedTranslationService.detectLanguageWithProtection(text);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Language detection error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Language detection failed'
      });
    }
  }

  // Currency conversion endpoints
  async convertCurrency(req: Request, res: Response) {
    try {
      const validatedData = currencyConversionRequestSchema.parse(req.body);
      const userId = req.user?.id;

      const result = await enhancedCurrencyService.convertCurrency({
        ...validatedData,
        userId: userId?.toString()
      });

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Currency conversion error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Currency conversion failed'
      });
    }
  }

  async convertCurrencyBatch(req: Request, res: Response) {
    try {
      const { requests } = batchCurrencyConversionRequestSchema.parse(req.body);
      const userId = req.user?.id;

      const results = await enhancedCurrencyService.convertBatch(
        requests.map(req => ({ ...req, userId: userId?.toString() }))
      );

      res.json({
        success: true,
        data: results
      });
    } catch (error: any) {
      console.error('Batch currency conversion error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Batch currency conversion failed'
      });
    }
  }

  async formatPrice(req: Request, res: Response) {
    try {
      const { amount, currency } = req.body;
      const userId = req.user?.id;

      if (!amount || !currency) {
        return res.status(400).json({
          success: false,
          error: 'Amount and currency are required'
        });
      }

      const formatted = await enhancedCurrencyService.formatPriceDisplay(
        parseFloat(amount),
        currency,
        userId || undefined
      );

      res.json({
        success: true,
        data: { formatted }
      });
    } catch (error: any) {
      console.error('Price formatting error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Price formatting failed'
      });
    }
  }

  // User preferences endpoints
  async getUserCurrencyPreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
      }

      const preferences = await enhancedCurrencyService.getUserCurrencyPreferences(userId);

      res.json({
        success: true,
        data: preferences
      });
    } catch (error: any) {
      console.error('Get currency preferences error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get currency preferences'
      });
    }
  }

  async updateUserCurrencyPreferences(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'User not authenticated'
        });
      }

      const validatedData = userCurrencyPreferencesSchema.parse(req.body);

      const preferences = await enhancedCurrencyService.updateUserCurrencyPreferences(
        userId,
        validatedData
      );

      res.json({
        success: true,
        data: preferences
      });
    } catch (error: any) {
      console.error('Update currency preferences error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }

      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update currency preferences'
      });
    }
  }

  // Protected content endpoints
  async checkProtectedContent(req: Request, res: Response) {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({
          success: false,
          error: 'Text is required'
        });
      }

      const isProtected = await protectedContentService.isProtectedTerm(text);

      res.json({
        success: true,
        data: { isProtected }
      });
    } catch (error: any) {
      console.error('Protected content check error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Protected content check failed'
      });
    }
  }

  async filterContent(req: Request, res: Response) {
    try {
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({
          success: false,
          error: 'Content is required'
        });
      }

      const result = await protectedContentService.filterContent(content);

      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Content filtering error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Content filtering failed'
      });
    }
  }

  async getSupportedLanguages(req: Request, res: Response) {
    try {
      // Return supported languages as static data for now
      const languages = [
        { code: 'en', name: 'English', nativeName: 'English' },
        { code: 'fr', name: 'French', nativeName: 'Français' },
        { code: 'es', name: 'Spanish', nativeName: 'Español' },
        { code: 'zh', name: 'Chinese', nativeName: '中文' },
        { code: 'de', name: 'German', nativeName: 'Deutsch' },
        { code: 'ja', name: 'Japanese', nativeName: '日本語' }
      ];

      res.json({
        success: true,
        data: languages
      });
    } catch (error: any) {
      console.error('Get supported languages error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get supported languages'
      });
    }
  }

  async getSupportedCurrencies(req: Request, res: Response) {
    try {
      // Return supported currencies as static data for now
      const currencies = [
        { code: 'USD', name: 'US Dollar', symbol: '$' },
        { code: 'EUR', name: 'Euro', symbol: '€' },
        { code: 'GBP', name: 'British Pound', symbol: '£' },
        { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
        { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' }
      ];

      res.json({
        success: true,
        data: currencies
      });
    } catch (error: any) {
      console.error('Get supported currencies error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get supported currencies'
      });
    }
  }

  async getStats(req: Request, res: Response) {
    try {
      const userId = req.user?.id ? Number(req.user.id) : undefined;

      const [translationStats, currencyStats] = await Promise.all([
        enhancedTranslationService.getTranslationStats(userId?.toString()),
        enhancedCurrencyService.getCurrencyConversionStats(userId)
      ]);

      res.json({
        success: true,
        data: {
          translation: translationStats,
          currency: currencyStats
        }
      });
    } catch (error: any) {
      console.error('Get stats error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get stats'
      });
    }
  }
}

export const enhancedI18nController = new EnhancedI18nController();
