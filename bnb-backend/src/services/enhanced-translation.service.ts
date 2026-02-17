import { translationService, TranslationRequest, TranslationResponse } from './translation.service';
import { protectedContentService, ContentFilterResult } from './protected-content.service';
import { CacheService } from './cache.service';

export interface EnhancedTranslationRequest extends TranslationRequest {
  respectProtectedContent?: boolean;
  userId?: string;
  context?: 'listing' | 'ui' | 'messaging' | 'admin';
}

export interface EnhancedTranslationResponse extends TranslationResponse {
  originalContent: string;
  protectedContent?: ContentFilterResult;
  wasFiltered: boolean;
  context?: string;
}

class EnhancedTranslationService {
  private cacheService: CacheService;
  private readonly CACHE_TTL = 24 * 60 * 60; // 24 hours

  constructor() {
    this.cacheService = new CacheService();
  }

  async translate(request: EnhancedTranslationRequest): Promise<EnhancedTranslationResponse> {
    const {
      text,
      targetLanguage,
      sourceLanguage,
      respectProtectedContent = true,
      userId,
      context
    } = request;

    try {
      // Check if we should translate at all
      if (!(await protectedContentService.shouldTranslate(text))) {
        return {
          translatedText: text,
          sourceLanguage: sourceLanguage || 'auto',
          targetLanguage,
          originalContent: text,
          wasFiltered: false,
          context
        };
      }

      // If protected content filtering is disabled, use standard translation
      if (!respectProtectedContent) {
        const standardResult = await translationService.translate({
          text,
          targetLanguage,
          sourceLanguage
        }, userId);

        return {
          ...standardResult,
          originalContent: text,
          wasFiltered: false,
          context
        };
      }

      // Extract translatable content
      const translatableParts = await protectedContentService.extractTranslatableContent(text);
      
      if (translatableParts.length === 0) {
        // Content is entirely protected, return as-is
        const filterResult = await protectedContentService.filterContent(text);
        return {
          translatedText: text,
          sourceLanguage: sourceLanguage || 'auto',
          targetLanguage,
          originalContent: text,
          protectedContent: filterResult,
          wasFiltered: true,
          context
        };
      }

      // Translate the translatable parts
      const translationMap = new Map<string, string>();
      const translatedParts: string[] = [];

      for (const part of translatableParts) {
        if (part.trim()) {
          const result = await translationService.translate({
            text: part,
            targetLanguage,
            sourceLanguage
          }, userId);

          translationMap.set(part, result.translatedText);
          translatedParts.push(result.translatedText);
        }
      }

      // Reconstruct the content with protected parts preserved
      const reconstructedContent = await protectedContentService.reconstructContent(
        text,
        translatedParts,
        translationMap
      );

      const filterResult = await protectedContentService.filterContent(text);

      return {
        translatedText: reconstructedContent,
        sourceLanguage: sourceLanguage || 'auto',
        targetLanguage,
        originalContent: text,
        protectedContent: filterResult,
        wasFiltered: filterResult.isProtected,
        context
      };

    } catch (error: any) {
      console.error('Enhanced translation service error:', error);
      
      // Return original text on error
      return {
        translatedText: text,
        sourceLanguage: sourceLanguage || 'auto',
        targetLanguage,
        originalContent: text,
        wasFiltered: false,
        context
      };
    }
  }

  async translateBatch(requests: EnhancedTranslationRequest[]): Promise<EnhancedTranslationResponse[]> {
    const results: EnhancedTranslationResponse[] = [];
    
    // Process in batches to avoid rate limits
    for (let i = 0; i < requests.length; i += 5) {
      const batch = requests.slice(i, i + 5);
      const batchPromises = batch.map(request => this.translate(request));
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('Batch enhanced translation error:', error);
        // Add fallback results
        batch.forEach(request => {
          results.push({
            translatedText: request.text,
            sourceLanguage: request.sourceLanguage || 'auto',
            targetLanguage: request.targetLanguage,
            originalContent: request.text,
            wasFiltered: false,
            context: request.context
          });
        });
      }
    }
    
    return results;
  }

  async translateListing(listing: {
    title?: string;
    description?: string;
    aboutSpace?: string;
    category?: string;
    tags?: string[];
  }, targetLanguage: string, userId?: string): Promise<{
    title?: string;
    description?: string;
    aboutSpace?: string;
    category?: string;
    tags?: string[];
  }> {
    const result: any = {};

    // Translate title (but respect that titles are often host-created and might be protected)
    if (listing.title) {
      const titleTranslation = await this.translate({
        text: listing.title,
        targetLanguage,
        respectProtectedContent: true,
        userId,
        context: 'listing'
      });
      result.title = titleTranslation.translatedText;
    }

    // Translate description
    if (listing.description) {
      const descTranslation = await this.translate({
        text: listing.description,
        targetLanguage,
        respectProtectedContent: true,
        userId,
        context: 'listing'
      });
      result.description = descTranslation.translatedText;
    }

    // Translate about space
    if (listing.aboutSpace) {
      const aboutTranslation = await this.translate({
        text: listing.aboutSpace,
        targetLanguage,
        respectProtectedContent: true,
        userId,
        context: 'listing'
      });
      result.aboutSpace = aboutTranslation.translatedText;
    }

    // Don't translate category - it's a protected system field
    result.category = listing.category;

    // Don't translate tags - they are protected content
    result.tags = listing.tags;

    return result;
  }

  async translateUIElements(elements: Record<string, string>, targetLanguage: string): Promise<Record<string, string>> {
    const result: Record<string, string> = {};

    for (const [key, value] of Object.entries(elements)) {
      const translation = await this.translate({
        text: value,
        targetLanguage,
        respectProtectedContent: true,
        context: 'ui'
      });
      result[key] = translation.translatedText;
    }

    return result;
  }

  async detectLanguageWithProtection(text: string): Promise<{ language: string; isProtected: boolean }> {
    const [language, isProtected] = await Promise.all([
      translationService.detectLanguage(text),
      protectedContentService.isProtectedTerm(text)
    ]);

    return { language, isProtected };
  }

  async getTranslationStats(userId?: string): Promise<{
    totalTranslations: number;
    protectedContentSkipped: number;
    cacheHitRate: number;
  }> {
    // This would typically query a database for accurate stats
    // For now, return mock data
    return {
      totalTranslations: 0,
      protectedContentSkipped: 0,
      cacheHitRate: 0
    };
  }

  // Method to pre-translate common UI elements
  async preTranslateUIElements(targetLanguages: string[]): Promise<void> {
    const commonUIElements = {
      'Search': 'Search',
      'Filter': 'Filter',
      'Book Now': 'Book Now',
      'Check Availability': 'Check Availability',
      'Contact Host': 'Contact Host',
      'Reviews': 'Reviews',
      'Amenities': 'Amenities',
      'Location': 'Location',
      'Price': 'Price',
      'Rating': 'Rating',
      'Guests': 'Guests',
      'Nights': 'Nights',
      'Total': 'Total',
      'Cancel': 'Cancel',
      'Confirm': 'Confirm',
      'Loading': 'Loading',
      'Error': 'Error',
      'Success': 'Success'
    };

    for (const language of targetLanguages) {
      await this.translateUIElements(commonUIElements, language);
    }
  }

  // Method to handle real-time translation for chat messages
  async translateMessage(
    message: string,
    targetLanguage: string,
    sourceLanguage?: string,
    userId?: string
  ): Promise<EnhancedTranslationResponse> {
    return this.translate({
      text: message,
      targetLanguage,
      sourceLanguage,
      respectProtectedContent: true,
      userId,
      context: 'messaging'
    });
  }

  // Method to translate admin content (less restrictive)
  async translateAdminContent(
    content: string,
    targetLanguage: string,
    userId?: string
  ): Promise<EnhancedTranslationResponse> {
    return this.translate({
      text: content,
      targetLanguage,
      respectProtectedContent: false, // Less restrictive for admin content
      userId,
      context: 'admin'
    });
  }
}

export const enhancedTranslationService = new EnhancedTranslationService();
