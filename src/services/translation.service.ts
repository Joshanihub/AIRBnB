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
  private readonly API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  private getCacheKey(text: string, targetLang: string, sourceLang?: string): string {
    const source = sourceLang || 'auto';
    return `translation:${source}:${targetLang}:${btoa(text)}`;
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

  private setCache(key: string, data: any, ttl: number = 300000): void { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    try {
      // Check cache first
      const cacheKey = this.getCacheKey(request.text, request.targetLanguage, request.sourceLanguage);
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/translation/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Translation failed');
      }

      const result = await response.json();
      
      // Cache the result
      this.setCache(cacheKey, result.data, 300000); // 5 minutes

      return result.data;
    } catch (error: any) {
      console.error('Translation service error:', error);
      throw error;
    }
  }

  async translateBatch(requests: TranslationRequest[]): Promise<TranslationResponse[]> {
    try {
      const response = await fetch(`${this.API_BASE_URL}/api/v1/translation/translate/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Batch translation failed');
      }

      const result = await response.json();
      return result.data;
    } catch (error: any) {
      console.error('Batch translation service error:', error);
      throw error;
    }
  }

  async getSupportedLanguages(): Promise<LanguageInfo[]> {
    try {
      const cacheKey = 'translation:supported_languages';
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached;
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/translation/languages`);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch supported languages');
      }

      const result = await response.json();
      
      // Cache for 24 hours
      this.setCache(cacheKey, result.data, 86400000);

      return result.data;
    } catch (error: any) {
      console.error('Get supported languages error:', error);
      throw error;
    }
  }

  async detectLanguage(text: string): Promise<string> {
    try {
      const cacheKey = `translation:detect:${btoa(text)}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached) {
        return cached.detectedLanguage;
      }

      const response = await fetch(`${this.API_BASE_URL}/api/v1/translation/detect-language`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Language detection failed');
      }

      const result = await response.json();
      
      // Cache for 1 hour
      this.setCache(cacheKey, result.data, 3600000);

      return result.data.detectedLanguage;
    } catch (error: any) {
      console.error('Language detection error:', error);
      throw error;
    }
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size;
  }
}

export const translationService = new TranslationService();
