import { CacheService } from './cache.service';

export interface ProtectedTerm {
  term: string;
  type: 'exact' | 'partial' | 'regex';
  category: 'brand' | 'system' | 'content' | 'pricing' | 'ui';
  caseSensitive?: boolean;
}

export interface ContentFilterResult {
  isProtected: boolean;
  filteredContent?: string;
  matchedTerms?: string[];
  originalContent: string;
}

class ProtectedContentService {
  private cacheService: CacheService;
  private protectedTerms: ProtectedTerm[];
  private readonly CACHE_KEY = 'protected:terms';
  private readonly CACHE_TTL = 24 * 60 * 60; // 24 hours

  constructor() {
    this.cacheService = new CacheService();
    this.protectedTerms = this.initializeProtectedTerms();
  }

  private initializeProtectedTerms(): ProtectedTerm[] {
    return [
      // Brand & System Names
      { term: 'Experiences', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Services', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Pricing', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Experience', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Activity', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Test Room for Payment - safari, wildlife, adventure', type: 'exact', category: 'content', caseSensitive: true },
      { term: 'Smart Stay Intelligence™', type: 'exact', category: 'brand', caseSensitive: true },
      { term: 'Trust Score', type: 'exact', category: 'brand', caseSensitive: true },
      
      // UI Elements & System Labels
      { term: 'home.servicesTitle', type: 'exact', category: 'ui', caseSensitive: true },
      { term: 'home.servicesSubtitle', type: 'exact', category: 'ui', caseSensitive: true },
      
      // Category tags (should not be translated)
      { term: 'safari', type: 'exact', category: 'content', caseSensitive: false },
      { term: 'wildlife', type: 'exact', category: 'content', caseSensitive: false },
      { term: 'hiking', type: 'exact', category: 'content', caseSensitive: false },
      { term: 'adventure', type: 'exact', category: 'content', caseSensitive: false },
      
      // Currency codes
      { term: 'USD', type: 'exact', category: 'pricing', caseSensitive: true },
      { term: 'EUR', type: 'exact', category: 'pricing', caseSensitive: true },
      { term: 'GBP', type: 'exact', category: 'pricing', caseSensitive: true },
      { term: 'KES', type: 'exact', category: 'pricing', caseSensitive: true },
      { term: 'JPY', type: 'exact', category: 'pricing', caseSensitive: true },
      
      // System metrics
      { term: 'Net Profit', type: 'exact', category: 'system', caseSensitive: true },
      { term: 'Trust Score', type: 'exact', category: 'system', caseSensitive: true },
      
      // Rating patterns (0.0 format)
      { term: '\\d+\\.\\d+', type: 'regex', category: 'system', caseSensitive: false },
      
      // Date patterns (preserve formatting)
      { term: '\\d{1,2}/\\d{1,2}/\\d{4}', type: 'regex', category: 'system', caseSensitive: false },
      { term: '\\d{4}-\\d{2}-\\d{2}', type: 'regex', category: 'system', caseSensitive: false },
      
      // Guest count patterns
      { term: '\\d+\\s*(guest|guests|person|people)', type: 'regex', category: 'system', caseSensitive: false },
    ];
  }

  async isProtectedTerm(text: string): Promise<boolean> {
    const cacheKey = `${this.CACHE_KEY}:check:${Buffer.from(text).toString('base64')}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached !== null) {
      return cached === 'true';
    }

    const isProtected = this.checkProtectedTerms(text);
    await this.cacheService.set(cacheKey, isProtected.toString(), this.CACHE_TTL);
    
    return isProtected;
  }

  private checkProtectedTerms(text: string): boolean {
    for (const protectedTerm of this.protectedTerms) {
      if (this.matchesTerm(text, protectedTerm)) {
        return true;
      }
    }
    return false;
  }

  private matchesTerm(text: string, term: ProtectedTerm): boolean {
    const searchText = term.caseSensitive ? text : text.toLowerCase();
    const searchTerm = term.caseSensitive ? term.term : term.term.toLowerCase();

    switch (term.type) {
      case 'exact':
        return searchText === searchTerm;
      
      case 'partial':
        return searchText.includes(searchTerm);
      
      case 'regex':
        try {
          const regex = new RegExp(term.term, term.caseSensitive ? 'g' : 'gi');
          return regex.test(text);
        } catch (error) {
          console.warn(`Invalid regex pattern: ${term.term}`, error);
          return false;
        }
      
      default:
        return false;
    }
  }

  async filterContent(content: string): Promise<ContentFilterResult> {
    const lines = content.split('\n');
    const filteredLines: string[] = [];
    const matchedTerms: string[] = [];
    let hasProtectedContent = false;

    for (const line of lines) {
      const lineResult = await this.filterLine(line);
      filteredLines.push(lineResult.filteredContent || line);
      
      if (lineResult.isProtected) {
        hasProtectedContent = true;
        matchedTerms.push(...(lineResult.matchedTerms || []));
      }
    }

    return {
      isProtected: hasProtectedContent,
      filteredContent: filteredLines.join('\n'),
      matchedTerms: [...new Set(matchedTerms)], // Remove duplicates
      originalContent: content
    };
  }

  private async filterLine(line: string): Promise<ContentFilterResult> {
    const words = line.split(/\s+/);
    const filteredWords: string[] = [];
    const matchedTerms: string[] = [];
    let hasProtectedContent = false;

    for (const word of words) {
      const isProtected = await this.isProtectedTerm(word);
      
      if (isProtected) {
        hasProtectedContent = true;
        matchedTerms.push(word);
        // Keep the original word unchanged
        filteredWords.push(word);
      } else {
        filteredWords.push(word);
      }
    }

    return {
      isProtected: hasProtectedContent,
      filteredContent: filteredWords.join(' '),
      matchedTerms,
      originalContent: line
    };
  }

  async extractTranslatableContent(content: string): Promise<string[]> {
    const result = await this.filterContent(content);
    
    if (!result.isProtected) {
      return [content];
    }

    // Split content into translatable and non-translatable parts
    const lines = content.split('\n');
    const translatableParts: string[] = [];
    let currentTranslatableBlock = '';

    for (const line of lines) {
      const lineResult = await this.filterLine(line);
      
      if (lineResult.isProtected) {
        // Save current translatable block if it exists
        if (currentTranslatableBlock.trim()) {
          translatableParts.push(currentTranslatableBlock.trim());
          currentTranslatableBlock = '';
        }
        // Skip protected lines
      } else {
        currentTranslatableBlock += (currentTranslatableBlock ? '\n' : '') + line;
      }
    }

    // Add the last block if it exists
    if (currentTranslatableBlock.trim()) {
      translatableParts.push(currentTranslatableBlock.trim());
    }

    return translatableParts;
  }

  async reconstructContent(
    originalContent: string, 
    translatedParts: string[], 
    translationMap: Map<string, string>
  ): Promise<string> {
    const lines = originalContent.split('\n');
    const reconstructedLines: string[] = [];
    let translationIndex = 0;

    for (const line of lines) {
      const lineResult = await this.filterLine(line);
      
      if (lineResult.isProtected) {
        // Keep protected lines unchanged
        reconstructedLines.push(line);
      } else {
        // Use translated content
        const translatedLine = translationMap.get(line) || translatedParts[translationIndex] || line;
        reconstructedLines.push(translatedLine);
        translationIndex++;
      }
    }

    return reconstructedLines.join('\n');
  }

  async addProtectedTerm(term: ProtectedTerm): Promise<void> {
    this.protectedTerms.push(term);
    await this.cacheService.del(this.CACHE_KEY);
  }

  async removeProtectedTerm(termToRemove: string): Promise<void> {
    this.protectedTerms = this.protectedTerms.filter(
      term => term.term !== termToRemove
    );
    await this.cacheService.del(this.CACHE_KEY);
  }

  async getProtectedTerms(): Promise<ProtectedTerm[]> {
    return [...this.protectedTerms];
  }

  async getProtectedTermsByCategory(category: ProtectedTerm['category']): Promise<ProtectedTerm[]> {
    return this.protectedTerms.filter(term => term.category === category);
  }

  // Helper method to check if content should be translated at all
  async shouldTranslate(content: string): Promise<boolean> {
    // Empty or whitespace-only content
    if (!content || !content.trim()) {
      return false;
    }

    // Content that's entirely protected
    const result = await this.filterContent(content);
    if (result.isProtected && result.filteredContent === result.originalContent) {
      return false;
    }

    // Content that's too short to be meaningful
    if (content.trim().length < 2) {
      return false;
    }

    // Content that's just numbers or codes
    if (/^[\d\s\-\+\.\,\(\)]+$/.test(content.trim())) {
      return false;
    }

    return true;
  }
}

export const protectedContentService = new ProtectedContentService();
