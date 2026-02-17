import { enhancedTranslationService } from './enhanced-translation.service';
import { CacheService } from './cache.service';

export interface HostTranslationPreferences {
  userId: number;
  autoTranslateDescriptions: boolean;
  autoTranslateResponses: boolean;
  preferredLanguages: string[];
  translationQualityThreshold: number;
}

export interface TranslationSuggestion {
  id: string;
  originalText: string;
  sourceLanguage: string;
  targetLanguage: string;
  suggestedTranslation: string;
  confidenceScore: number;
  contextType: 'listing' | 'ui' | 'messaging' | 'admin';
  status: 'pending' | 'approved' | 'rejected' | 'modified';
  alternatives?: string[];
  grammarIssues?: string[];
  culturalNotes?: string[];
}

export interface TranslationQualityMetrics {
  accuracy: number;
  fluency: number;
  consistency: number;
  culturalAppropriateness: number;
  overallScore: number;
  issues: string[];
  suggestions: string[];
}

class AITranslationService {
  private cacheService: CacheService;
  private readonly CACHE_TTL = 60 * 60; // 1 hour for AI suggestions

  constructor() {
    this.cacheService = new CacheService();
  }

  async generateTranslationSuggestions(
    originalText: string,
    targetLanguages: string[],
    contextType: 'listing' | 'ui' | 'messaging' | 'admin',
    sourceLanguage?: string
  ): Promise<TranslationSuggestion[]> {
    const suggestions: TranslationSuggestion[] = [];

    for (const targetLanguage of targetLanguages) {
      try {
        // Get enhanced translation with quality metrics
        const translation = await enhancedTranslationService.translate({
          text: originalText,
          targetLanguage,
          sourceLanguage,
          respectProtectedContent: true,
          context: contextType as any
        });

        // Generate AI-powered suggestions
        const aiSuggestions = await this.generateAISuggestions(
          originalText,
          translation.translatedText,
          targetLanguage,
          contextType
        );

        suggestions.push({
          id: this.generateSuggestionId(),
          originalText,
          sourceLanguage: translation.sourceLanguage,
          targetLanguage,
          suggestedTranslation: translation.translatedText,
          confidenceScore: translation.confidence || 0.8,
          contextType,
          status: 'pending',
          alternatives: aiSuggestions.alternatives,
          grammarIssues: aiSuggestions.grammarIssues,
          culturalNotes: aiSuggestions.culturalNotes
        });
      } catch (error) {
        console.error(`Failed to generate suggestion for ${targetLanguage}:`, error);
      }
    }

    return suggestions;
  }

  private async generateAISuggestions(
    originalText: string,
    translatedText: string,
    targetLanguage: string,
    contextType: string
  ): Promise<{
    alternatives: string[];
    grammarIssues: string[];
    culturalNotes: string[];
  }> {
    // In a real implementation, this would call an AI service like GPT-4
    // For now, we'll simulate AI suggestions based on common patterns

    const alternatives: string[] = [];
    const grammarIssues: string[] = [];
    const culturalNotes: string[] = [];

    // Generate alternatives based on context
    if (contextType === 'listing') {
      alternatives.push(
        await this.generateAlternativeTranslation(originalText, targetLanguage, 'formal'),
        await this.generateAlternativeTranslation(originalText, targetLanguage, 'casual')
      );
    }

    // Check for common grammar issues
    if (translatedText.length < originalText.length * 0.5) {
      grammarIssues.push('Translation seems significantly shorter than original');
    }

    // Add cultural context notes
    if (targetLanguage === 'ja' || targetLanguage === 'ko') {
      culturalNotes.push('Consider using appropriate honorifics for formal listings');
    }

    if (targetLanguage === 'ar') {
      culturalNotes.push('Ensure text follows right-to-left formatting');
    }

    return {
      alternatives: alternatives.filter(alt => alt && alt !== translatedText),
      grammarIssues,
      culturalNotes
    };
  }

  private async generateAlternativeTranslation(
    originalText: string,
    targetLanguage: string,
    style: 'formal' | 'casual'
  ): Promise<string> {
    // Simulate alternative translation with style adjustment
    const baseTranslation = await enhancedTranslationService.translate({
      text: originalText,
      targetLanguage,
      respectProtectedContent: true
    });

    // In a real implementation, this would use AI to adjust the style
    let alternative = baseTranslation.translatedText;

    if (style === 'formal') {
      // Add formal markers (simplified simulation)
      if (targetLanguage === 'de') {
        alternative = alternative.replace(/du/g, 'Sie');
      } else if (targetLanguage === 'fr') {
        alternative = alternative.replace(/tu/g, 'vous');
      }
    }

    return alternative;
  }

  async analyzeTranslationQuality(
    originalText: string,
    translatedText: string,
    sourceLanguage: string,
    targetLanguage: string,
    contextType: string
  ): Promise<TranslationQualityMetrics> {
    // Simulate AI quality analysis
    const accuracy = this.calculateAccuracy(originalText, translatedText);
    const fluency = this.calculateFluency(translatedText, targetLanguage);
    const consistency = this.calculateConsistency(originalText, translatedText);
    const culturalAppropriateness = this.calculateCulturalAppropriateness(
      translatedText,
      targetLanguage,
      contextType
    );

    const overallScore = (accuracy + fluency + consistency + culturalAppropriateness) / 4;
    const issues = this.identifyIssues(accuracy, fluency, consistency, culturalAppropriateness);
    const suggestions = this.generateSuggestions(issues, contextType);

    return {
      accuracy,
      fluency,
      consistency,
      culturalAppropriateness,
      overallScore,
      issues,
      suggestions
    };
  }

  private calculateAccuracy(originalText: string, translatedText: string): number {
    // Simplified accuracy calculation based on length and content preservation
    const lengthRatio = translatedText.length / originalText.length;
    let accuracy = 0.8; // Base score

    if (lengthRatio >= 0.7 && lengthRatio <= 1.5) {
      accuracy += 0.1;
    }

    // Check for key content preservation (simplified)
    const originalWords = originalText.toLowerCase().split(/\s+/);
    const translatedWords = translatedText.toLowerCase().split(/\s+/);
    
    if (Math.abs(originalWords.length - translatedWords.length) <= 2) {
      accuracy += 0.1;
    }

    return Math.min(1.0, accuracy);
  }

  private calculateFluency(translatedText: string, targetLanguage: string): number {
    // Simulate fluency checking
    let fluency = 0.7; // Base score

    // Check for common fluency indicators
    if (!translatedText.includes('  ')) { // No double spaces
      fluency += 0.1;
    }

    if (translatedText.match(/[.!?]$/)) { // Proper ending punctuation
      fluency += 0.1;
    }

    // Language-specific checks
    if (targetLanguage === 'en' && translatedText.match(/\b(a|an|the)\b/)) {
      fluency += 0.1; // Contains articles
    }

    return Math.min(1.0, fluency);
  }

  private calculateConsistency(originalText: string, translatedText: string): number {
    // Check for consistent terminology and style
    let consistency = 0.8; // Base score

    // Check for consistent use of terminology
    const originalTerms = this.extractKeyTerms(originalText);
    const translatedTerms = this.extractKeyTerms(translatedText);

    if (originalTerms.length > 0 && translatedTerms.length > 0) {
      consistency += 0.1;
    }

    // Check for consistent tone (simplified)
    const originalTone = this.detectTone(originalText);
    const translatedTone = this.detectTone(translatedText);

    if (originalTone === translatedTone) {
      consistency += 0.1;
    }

    return Math.min(1.0, consistency);
  }

  private calculateCulturalAppropriateness(
    translatedText: string,
    targetLanguage: string,
    contextType: string
  ): number {
    // Simulate cultural appropriateness checking
    let appropriateness = 0.8; // Base score

    // Context-specific cultural considerations
    if (contextType === 'listing') {
      // Check for culturally appropriate hospitality language
      if (targetLanguage === 'ja' && translatedText.includes('ようこそ')) {
        appropriateness += 0.1;
      }

      if (targetLanguage === 'es' && translatedText.includes('bienvenido')) {
        appropriateness += 0.1;
      }
    }

    // Avoid potentially problematic phrases
    const problematicPhrases = ['guarantee', 'promise', 'always'];
    const hasProblematicPhrases = problematicPhrases.some(phrase =>
      translatedText.toLowerCase().includes(phrase)
    );

    if (!hasProblematicPhrases) {
      appropriateness += 0.1;
    }

    return Math.min(1.0, appropriateness);
  }

  private extractKeyTerms(text: string): string[] {
    // Simple key term extraction (would be more sophisticated in real implementation)
    const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
    return [...new Set(words)].slice(0, 10); // Return up to 10 unique terms
  }

  private detectTone(text: string): 'formal' | 'casual' | 'neutral' {
    const formalIndicators = ['please', 'thank you', 'sincerely', 'respectfully'];
    const casualIndicators = ['hey', 'hi', 'cool', 'awesome', 'great'];

    const lowerText = text.toLowerCase();
    
    const formalCount = formalIndicators.filter(indicator => 
      lowerText.includes(indicator)
    ).length;
    
    const casualCount = casualIndicators.filter(indicator => 
      lowerText.includes(indicator)
    ).length;

    if (formalCount > casualCount) return 'formal';
    if (casualCount > formalCount) return 'casual';
    return 'neutral';
  }

  private identifyIssues(
    accuracy: number,
    fluency: number,
    consistency: number,
    culturalAppropriateness: number
  ): string[] {
    const issues: string[] = [];

    if (accuracy < 0.7) issues.push('Low accuracy - meaning may be lost');
    if (fluency < 0.7) issues.push('Poor fluency - text sounds unnatural');
    if (consistency < 0.7) issues.push('Inconsistent terminology or style');
    if (culturalAppropriateness < 0.7) issues.push('Culturally inappropriate content');

    return issues;
  }

  private generateSuggestions(issues: string[], contextType: string): string[] {
    const suggestions: string[] = [];

    if (issues.includes('Low accuracy - meaning may be lost')) {
      suggestions.push('Consider professional human translation for important content');
    }

    if (issues.includes('Poor fluency - text sounds unnatural')) {
      suggestions.push('Review and edit for natural flow and readability');
    }

    if (issues.includes('Inconsistent terminology or style')) {
      suggestions.push('Create a glossary of key terms for consistency');
    }

    if (issues.includes('Culturally inappropriate content')) {
      suggestions.push('Consult with native speakers for cultural review');
    }

    if (contextType === 'listing') {
      suggestions.push('Focus on clear, appealing descriptions that highlight key features');
    }

    return suggestions;
  }

  async autoTranslateForHost(
    hostId: number,
    content: {
      title?: string;
      description?: string;
      aboutSpace?: string;
    },
    preferences: HostTranslationPreferences
  ): Promise<{
    translated: Record<string, any>;
    quality: Record<string, TranslationQualityMetrics>;
    suggestions: TranslationSuggestion[];
  }> {
    const result: any = {
      translated: {},
      quality: {},
      suggestions: []
    };

    if (!preferences.autoTranslateDescriptions) {
      return result;
    }

    for (const [key, text] of Object.entries(content)) {
      if (!text) continue;

      const translations: any = {};
      const qualities: any = {};

      for (const language of preferences.preferredLanguages) {
        try {
          const translation = await enhancedTranslationService.translate({
            text,
            targetLanguage: language,
            respectProtectedContent: true,
            context: 'listing'
          });

          const quality = await this.analyzeTranslationQuality(
            text,
            translation.translatedText,
            translation.sourceLanguage,
            language,
            'listing'
          );

          if (quality.overallScore >= preferences.translationQualityThreshold) {
            translations[language] = translation.translatedText;
            qualities[language] = quality;
          }
        } catch (error) {
          console.error(`Auto-translation failed for ${language}:`, error);
        }
      }

      result.translated[key] = translations;
      result.quality[key] = qualities;
    }

    // Generate suggestions for improvement
    const allTexts = Object.values(content).filter(Boolean) as string[];
    if (allTexts.length > 0) {
      const suggestions = await this.generateTranslationSuggestions(
        allTexts[0], // Use first text as representative
        preferences.preferredLanguages,
        'listing'
      );
      result.suggestions = suggestions;
    }

    return result;
  }

  async translateMessageForHost(
    hostId: number,
    message: string,
    targetLanguage: string,
    preferences: HostTranslationPreferences
  ): Promise<{
    translated: string;
    quality: TranslationQualityMetrics;
    shouldSend: boolean;
  }> {
    if (!preferences.autoTranslateResponses) {
      return {
        translated: message,
        quality: {
          accuracy: 1,
          fluency: 1,
          consistency: 1,
          culturalAppropriateness: 1,
          overallScore: 1,
          issues: [],
          suggestions: []
        },
        shouldSend: false
      };
    }

    try {
      const translation = await enhancedTranslationService.translate({
        text: message,
        targetLanguage,
        respectProtectedContent: true,
        context: 'messaging'
      });

      const quality = await this.analyzeTranslationQuality(
        message,
        translation.translatedText,
        translation.sourceLanguage,
        targetLanguage,
        'messaging'
      );

      return {
        translated: translation.translatedText,
        quality,
        shouldSend: quality.overallScore >= preferences.translationQualityThreshold
      };
    } catch (error) {
      console.error('Message translation failed:', error);
      return {
        translated: message,
        quality: {
          accuracy: 0,
          fluency: 0,
          consistency: 0,
          culturalAppropriateness: 0,
          overallScore: 0,
          issues: ['Translation failed'],
          suggestions: ['Send original message']
        },
        shouldSend: false
      };
    }
  }

  private generateSuggestionId(): string {
    return `suggestion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async getHostTranslationHistory(hostId: number): Promise<{
    totalTranslations: number;
    averageQuality: number;
    languageUsage: Record<string, number>;
    recentTranslations: Array<{
      id: string;
      originalText: string;
      translatedText: string;
      language: string;
      quality: number;
      timestamp: Date;
    }>;
  }> {
    // In a real implementation, this would query the database
    // For now, return mock data
    return {
      totalTranslations: 0,
      averageQuality: 0,
      languageUsage: {},
      recentTranslations: []
    };
  }
}

export const aiTranslationService = new AITranslationService();
