/**
 * Multi-Provider Translation Service
 * 
 * Supports multiple translation APIs with automatic fallback:
 * 1. TranslateAPI.ai (Primary) - 8,000 chars/day free
 * 2. TranslatePlus (Fallback) - 10,000 chars/month free
 * 3. LibreTranslate (Offline fallback) - Self-hosted, unlimited
 * 
 * Architecture: Client → API Gateway → Translation Service → Cache (Redis)
 */

import axios from 'axios';
import { CacheService } from './cache.service';

// Types
export interface TranslationRequest {
  text: string;
  targetLanguage: string;
  sourceLanguage?: string;
}

export interface TranslationResponse {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  confidence?: number;
  provider: string;
}

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
}

export interface TranslationProvider {
  name: string;
  translate(request: TranslationRequest): Promise<TranslationResponse>;
  getSupportedLanguages(): Promise<LanguageInfo[]>;
  isAvailable(): Promise<boolean>;
}

/**
 * TranslateAPI.ai Provider
 * - 8,000 characters/day free tier
 * - 100+ languages
 * - Sub-100ms response times
 */
class TranslateAPIProvider implements TranslationProvider {
  name = 'TranslateAPI.ai';
  private apiUrl = 'https://api.translateapi.ai/v1';
  private apiKey = process.env.TRANSLATE_API_KEY || '';
  private cacheService: CacheService;

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    const response = await axios.post(`${this.apiUrl}/translate`, {
      text: request.text,
      target_language: request.targetLanguage,
      source_language: request.sourceLanguage || 'auto'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey
      },
      timeout: 15000
    });

    return {
      translatedText: response.data.translated_text,
      sourceLanguage: response.data.source_language || request.sourceLanguage || 'auto',
      targetLanguage: request.targetLanguage,
      confidence: response.data.confidence,
      provider: this.name
    };
  }

  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    const response = await axios.get(`${this.apiUrl}/languages`, {
      headers: { 'X-API-Key': this.apiKey },
      timeout: 10000
    });

    return response.data.languages.map((lang: any) => ({
      code: lang.code,
      name: lang.name,
      nativeName: lang.native_name || lang.name
    }));
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      // Quick health check
      await axios.get(`${this.apiUrl}/languages`, {
        headers: { 'X-API-Key': this.apiKey },
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * TranslatePlus Provider
 * - 10,000 characters/month free tier
 * - 100+ languages
 * - Production-ready
 */
class TranslatePlusProvider implements TranslationProvider {
  name = 'TranslatePlus';
  private apiUrl = 'https://api.translateplus.io/v1';
  private apiKey = process.env.TRANSLATE_PLUS_API_KEY || '';
  private cacheService: CacheService;

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    const response = await axios.post(`${this.apiUrl}/translate`, {
      text: request.text,
      target: request.targetLanguage,
      source: request.sourceLanguage || 'auto'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      timeout: 15000
    });

    return {
      translatedText: response.data.translations?.[0]?.text || response.data.translated_text,
      sourceLanguage: response.data.source_language || request.sourceLanguage || 'auto',
      targetLanguage: request.targetLanguage,
      confidence: response.data.confidence || 0.9,
      provider: this.name
    };
  }

  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    const response = await axios.get(`${this.apiUrl}/languages`, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` },
      timeout: 10000
    });

    return response.data.languages.map((lang: any) => ({
      code: lang.code,
      name: lang.name,
      nativeName: lang.native || lang.name
    }));
  }

  async isAvailable(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      await axios.get(`${this.apiUrl}/languages`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` },
        timeout: 5000
      });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * LibreTranslate Provider (Self-hosted / Free)
 * - Unlimited usage (self-hosted)
 * - 29+ languages
 * - Open source
 */
class LibreTranslateProvider implements TranslationProvider {
  name = 'LibreTranslate';
  // Use public instance or self-hosted
  private apiUrl = process.env.LIBRETRANSLATE_URL || 'https://libretranslate.com';
  private apiKey = process.env.LIBRETRANSLATE_API_KEY || '';
  private cacheService: CacheService;

  constructor(cacheService: CacheService) {
    this.cacheService = cacheService;
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    const response = await axios.post(`${this.apiUrl}/translate`, {
      q: request.text,
      target: request.targetLanguage,
      source: request.sourceLanguage || 'auto',
      format: 'text'
    }, {
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
      },
      timeout: 20000
    });

    return {
      translatedText: response.data.translatedText,
      sourceLanguage: response.data.detectedLanguage?.language || request.sourceLanguage || 'auto',
      targetLanguage: request.targetLanguage,
      confidence: response.data.detectedLanguage?.confidence || 0.8,
      provider: this.name
    };
  }

  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    const response = await axios.get(`${this.apiUrl}/languages`, { timeout: 10000 });
    return response.data.map((lang: any) => ({
      code: lang.code,
      name: lang.name,
      nativeName: lang.name
    }));
  }

  async isAvailable(): Promise<boolean> {
    try {
      await axios.get(`${this.apiUrl}/languages`, { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Multi-Provider Translation Service
 * Automatic fallback chain with caching
 */
export class MultiProviderTranslationService {
  private providers: TranslationProvider[] = [];
  private cacheService: CacheService;
  private cacheTTL = 24 * 60 * 60; // 24 hours
  private rateLimitKey = 'translation:rate_limit';

  constructor() {
    this.cacheService = new CacheService();
    this.initializeProviders();
  }

  private initializeProviders() {
    // Add providers in priority order (fallback chain)
    this.providers = [
      new TranslateAPIProvider(this.cacheService),
      new TranslatePlusProvider(this.cacheService),
      new LibreTranslateProvider(this.cacheService)
    ];
  }

  private getCacheKey(text: string, targetLang: string, sourceLang?: string): string {
    const source = sourceLang || 'auto';
    return `translation:${source}:${targetLang}:${Buffer.from(text).toString('base64')}`;
  }

  private async checkRateLimit(userId?: string): Promise<boolean> {
    const key = userId ? `${this.rateLimitKey}:${userId}` : this.rateLimitKey;
    const current = await this.cacheService.get(key);
    const requests = current ? parseInt(current) : 0;
    
    // Allow 800 requests per day per user (within free tier limits)
    if (requests >= 800) {
      return false;
    }
    
    await this.cacheService.set(key, (requests + 1).toString(), 24 * 60 * 60);
    return true;
  }

  /**
   * Translate text with automatic provider fallback
   */
  async translate(request: TranslationRequest, userId?: string): Promise<TranslationResponse> {
    // Check rate limit
    if (!(await this.checkRateLimit(userId))) {
      throw new Error('Daily translation limit exceeded. Please try again tomorrow.');
    }

    // Check cache first
    const cacheKey = this.getCacheKey(request.text, request.targetLanguage, request.sourceLanguage);
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return { ...JSON.parse(cached), provider: 'cache' };
    }

    // Try each provider in order
    let lastError: Error | null = null;
    
    for (const provider of this.providers) {
      try {
        const isAvailable = await provider.isAvailable();
        if (!isAvailable) {
          console.log(`[Translation] Provider ${provider.name} not available, skipping...`);
          continue;
        }

        console.log(`[Translation] Using provider: ${provider.name}`);
        const result = await provider.translate(request);
        
        // Cache successful result
        await this.cacheService.set(cacheKey, JSON.stringify(result), this.cacheTTL);
        
        return result;
      } catch (error: any) {
        console.error(`[Translation] Provider ${provider.name} failed:`, error.message);
        lastError = error;
        continue; // Try next provider
      }
    }

    // All providers failed
    throw new Error(lastError?.message || 'All translation providers failed');
  }

  /**
   * Batch translation with rate limiting
   */
  async translateBatch(requests: TranslationRequest[], userId?: string): Promise<TranslationResponse[]> {
    const results: TranslationResponse[] = [];
    
    // Process in batches of 5
    for (let i = 0; i < requests.length; i += 5) {
      const batch = requests.slice(i, i + 5);
      
      const batchResults = await Promise.all(
        batch.map(req => 
          this.translate(req, userId).catch(err => ({
            translatedText: req.text, // Return original on failure
            sourceLanguage: req.sourceLanguage || 'unknown',
            targetLanguage: req.targetLanguage,
            provider: 'fallback',
            confidence: 0
          }))
        )
      );
      
      results.push(...batchResults);
      
      // Rate limiting delay between batches
      if (i + 5 < requests.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }

  /**
   * Get supported languages from primary provider
   */
  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    for (const provider of this.providers) {
      try {
        if (await provider.isAvailable()) {
          return await provider.getSupportedLanguages();
        }
      } catch {
        continue;
      }
    }

    // Fallback list
    return [
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'es', name: 'Spanish', nativeName: 'Español' },
      { code: 'fr', name: 'French', nativeName: 'Français' },
      { code: 'de', name: 'German', nativeName: 'Deutsch' },
      { code: 'zh', name: 'Chinese', nativeName: '中文' },
      { code: 'ja', name: 'Japanese', nativeName: '日本語' },
      { code: 'ko', name: 'Korean', nativeName: '한국어' },
      { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
      { code: 'it', name: 'Italian', nativeName: 'Italiano' },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية' }
    ];
  }

  /**
   * Detect language of text
   */
  async detectLanguage(text: string): Promise<{ language: string; confidence: number }> {
    // Use first available provider for detection
    for (const provider of this.providers) {
      try {
        if (provider instanceof TranslateAPIProvider || provider instanceof TranslatePlusProvider) {
          const result = await provider.translate({
            text,
            targetLanguage: 'en',
            sourceLanguage: 'auto'
          });
          return {
            language: result.sourceLanguage,
            confidence: result.confidence || 0.8
          };
        }
      } catch {
        continue;
      }
    }
    
    return { language: 'en', confidence: 0.5 };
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
}

// Export singleton instance
export const multiProviderTranslationService = new MultiProviderTranslationService();