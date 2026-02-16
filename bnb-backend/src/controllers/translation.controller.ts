import { Request, Response } from 'express';
import { translationService, TranslationRequest } from '../services/translation.service';
import { z } from 'zod';

// Validation schemas
const translateRequestSchema = z.object({
  text: z.string().min(1).max(5000),
  targetLanguage: z.string().min(2).max(5),
  sourceLanguage: z.string().min(2).max(5).optional()
});

const translateBatchRequestSchema = z.object({
  requests: z.array(translateRequestSchema).max(10) // Max 10 translations per batch
});

const detectLanguageRequestSchema = z.object({
  text: z.string().min(1).max(5000)
});

class TranslationController {
  async translate(req: Request, res: Response) {
    try {
      const validated = translateRequestSchema.parse(req.body);
      
      // Get user ID from authenticated request (if available)
      const userId = (req as any).user?.id;
      
      const result = await translationService.translate(validated, userId);
      
      res.json({
        success: true,
        data: result
      });
    } catch (error: any) {
      console.error('Translation controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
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
      const validated = translateBatchRequestSchema.parse(req.body);
      
      // Get user ID from authenticated request (if available)
      const userId = (req as any).user?.id;
      
      const results = await translationService.translateBatch(validated.requests, userId);
      
      res.json({
        success: true,
        data: results
      });
    } catch (error: any) {
      console.error('Batch translation controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Batch translation failed'
      });
    }
  }

  async getSupportedLanguages(req: Request, res: Response) {
    try {
      const languages = await translationService.getSupportedLanguages();
      
      res.json({
        success: true,
        data: languages
      });
    } catch (error: any) {
      console.error('Get supported languages controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch supported languages'
      });
    }
  }

  async detectLanguage(req: Request, res: Response) {
    try {
      const validated = detectLanguageRequestSchema.parse(req.body);
      
      const detectedLanguage = await translationService.detectLanguage(validated.text);
      
      res.json({
        success: true,
        data: {
          text: validated.text,
          detectedLanguage
        }
      });
    } catch (error: any) {
      console.error('Language detection controller error:', error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request parameters',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: error.message || 'Language detection failed'
      });
    }
  }

  async getTranslationStats(req: Request, res: Response) {
    try {
      // This would typically fetch from a database
      // For now, return mock stats
      const stats = {
        totalTranslations: 0,
        languagesSupported: 100,
        averageResponseTime: '95ms',
        cacheHitRate: '87%',
        dailyUsage: {
          used: 0,
          limit: 800
        }
      };
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error: any) {
      console.error('Get translation stats controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch translation stats'
      });
    }
  }
}

export const translationController = new TranslationController();
