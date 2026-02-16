import axios from 'axios';
import { CacheService } from './cache.service';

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
}

export interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
}

class TranslationService {
  private cacheService: CacheService;
  private readonly API_BASE_URL = 'https://api.translateapi.ai/v1';
  private readonly CACHE_TTL = 24 * 60 * 60; // 24 hours
  private readonly RATE_LIMIT_KEY = 'translation:rate_limit';

  constructor() {
    this.cacheService = new CacheService();
  }

  private getCacheKey(text: string, targetLang: string, sourceLang?: string): string {
    const source = sourceLang || 'auto';
    return `translation:${source}:${targetLang}:${Buffer.from(text).toString('base64')}`;
  }

  private async checkRateLimit(userId?: string): Promise<boolean> {
    const key = userId ? `${this.RATE_LIMIT_KEY}:${userId}` : this.RATE_LIMIT_KEY;
    const current = await this.cacheService.get(key);
    const requests = current ? parseInt(current) : 0;
    
    // Free tier: 8,000 characters/day (~800 requests of 10 chars each)
    if (requests >= 800) {
      return false;
    }
    
    await this.cacheService.set(key, (requests + 1).toString(), 24 * 60 * 60); // 24 hours
    return true;
  }

  async translate(request: TranslationRequest, userId?: string): Promise<TranslationResponse> {
    try {
      // Check rate limit
      if (!(await this.checkRateLimit(userId))) {
        throw new Error('Daily translation limit exceeded. Please try again tomorrow.');
      }

      // Check cache first
      const cacheKey = this.getCacheKey(request.text, request.targetLanguage, request.sourceLanguage);
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      // Make API request
      const response = await axios.post(`${this.API_BASE_URL}/translate`, {
        text: request.text,
        target_language: request.targetLanguage,
        source_language: request.sourceLanguage || 'auto'
      }, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': process.env.TRANSLATE_API_KEY || ''
        },
        timeout: 10000 // 10 second timeout
      });

      const result: TranslationResponse = {
        translatedText: response.data.translated_text,
        sourceLanguage: response.data.source_language || request.sourceLanguage || 'auto',
        targetLanguage: request.targetLanguage,
        confidence: response.data.confidence
      };

      // Cache the result
      await this.cacheService.set(cacheKey, JSON.stringify(result), this.CACHE_TTL);

      return result;

    } catch (error: any) {
      console.error('Translation service error:', error);
      
      if (error.response?.status === 429) {
        throw new Error('Translation service rate limit exceeded. Please try again later.');
      } else if (error.response?.status === 401) {
        throw new Error('Translation service authentication failed.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Translation service timeout. Please try again.');
      }
      
      throw new Error('Translation service temporarily unavailable.');
    }
  }

  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    try {
      const cacheKey = 'translation:supported_languages';
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const response = await axios.get(`${this.API_BASE_URL}/languages`, {
        headers: {
          'X-API-Key': process.env.TRANSLATE_API_KEY || ''
        },
        timeout: 10000
      });

      const languages: LanguageInfo[] = response.data.languages.map((lang: any) => ({
        code: lang.code,
        name: lang.name,
        nativeName: lang.native_name || lang.name
      }));

      // Cache for 7 days
      await this.cacheService.set(cacheKey, JSON.stringify(languages), 7 * 24 * 60 * 60);

      return languages;

    } catch (error: any) {
      console.error('Failed to fetch supported languages:', error);
      
      // Return common languages as fallback
      return [
        { code: 'en', name: 'English', nativeName: 'English' },
        { code: 'es', name: 'Spanish', nativeName: 'Español' },
        { code: 'fr', name: 'French', nativeName: 'Français' },
        { code: 'de', name: 'German', nativeName: 'Deutsch' },
        { code: 'it', name: 'Italian', nativeName: 'Italiano' },
        { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
        { code: 'zh', name: 'Chinese', nativeName: '中文' },
        { code: 'ja', name: 'Japanese', nativeName: '日本語' },
        { code: 'ko', name: 'Korean', nativeName: '한국어' },
        { code: 'ar', name: 'Arabic', nativeName: 'العربية' }
      ];
    }
  }

  async detectLanguage(text: string): Promise<string> {
    try {
      const cacheKey = `translation:detect:${Buffer.from(text).toString('base64')}`;
      const cached = await this.cacheService.get(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await axios.post(`${this.API_BASE_URL}/detect`, {
        text
      }, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': process.env.TRANSLATE_API_KEY || ''
        },
        timeout: 10000
      });

      const detectedLanguage = response.data.language;
      
      // Cache for 24 hours
      await this.cacheService.set(cacheKey, detectedLanguage, this.CACHE_TTL);

      return detectedLanguage;

    } catch (error: any) {
      console.error('Language detection failed:', error);
      return 'en'; // Default to English
    }
  }

  async translateBatch(requests: TranslationRequest[], userId?: string): Promise<TranslationResponse[]> {
    const results: TranslationResponse[] = [];
    
    // Process in batches of 5 to avoid rate limits
    for (let i = 0; i < requests.length; i += 5) {
      const batch = requests.slice(i, i + 5);
      const batchPromises = batch.map(request => this.translate(request, userId));
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('Batch translation error:', error);
        // Add partial results or skip failed translations
        batch.forEach((request, index) => {
          results.push({
            translatedText: request.text, // Return original text on failure
            sourceLanguage: request.sourceLanguage || 'unknown',
            targetLanguage: request.targetLanguage,
            confidence: 0
          });
        });
      }
    }
    
    return results;
  }
}

export const translationService = new TranslationService();
