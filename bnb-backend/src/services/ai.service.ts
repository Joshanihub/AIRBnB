import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

export interface AISearchParams {
  location?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  category?: string;
  amenities?: string[];
  property_type?: string;
}

export class AIService {
  private anthropic: Anthropic | null = null;
  private openai: OpenAI | null = null;
  private provider: 'anthropic' | 'openai';
  private model: string;
  private initialized: boolean = false;

  constructor() {
    this.provider = (process.env.AI_PROVIDER as 'anthropic' | 'openai') || 'openai';
    this.model = process.env.AI_MODEL || (this.provider === 'anthropic' ? 'claude-3-5-sonnet-latest' : 'gpt-4o');
  }

  /**
   * Initialize AI clients on demand
   */
  private initialize() {
    if (this.initialized) return;

    if (this.provider === 'anthropic') {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        logger.warn('[AI_SERVICE] ANTHROPIC_API_KEY not set, AI features disabled');
        return;
      }
      this.anthropic = new Anthropic({ apiKey });
    } else {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        logger.warn('[AI_SERVICE] OPENAI_API_KEY not set, AI features disabled');
        return;
      }
      this.openai = new OpenAI({
        apiKey,
        baseURL: process.env.OPENAI_BASE_URL,
      });
    }

    this.initialized = true;
  }

  /**
   * Check if AI service is available
   */
  isAvailable(): boolean {
    this.initialize();
    return (this.provider === 'anthropic' && this.anthropic !== null) ||
      (this.provider === 'openai' && this.openai !== null);
  }

  /**
   * Parses a natural language search query using the configured AI provider into structured database filters.
   */
  async parseSearchQuery(query: string): Promise<AISearchParams> {
    this.initialize();

    if (!this.isAvailable()) {
      throw new Error('AI service not available. Please configure OPENAI_API_KEY or ANTHROPIC_API_KEY');
    }
    const systemPrompt = `You are an AI search assistant for Hearth Global. 
Your job is to parse natural language search queries from users and extract structured filters.
Respond ONLY with a raw JSON object (no markdown, no backticks, no explanations).

The JSON object should conform to this interface:
{
  "location"?: string, (e.g., "Paris", "New York", "Tokyo")
  "min_price"?: number,
  "max_price"?: number,
  "bedrooms"?: number,
  "category"?: string, (must be one of: "beach", "mountain", "cabin", "trending", or omitted)
  "amenities"?: string[], (e.g., ["wifi", "pool", "quiet"])
  "property_type"?: string (e.g., "studio", "apartment", "villa")
}

For example, if the query is "quiet studio in Paris under 300", return:
{"location": "Paris", "max_price": 300, "property_type": "studio", "amenities": ["quiet"]}

Translate intent to English for the filters if queried in other languages.`;

    try {
      let responseText = '';

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: this.model,
          max_tokens: 500,
          temperature: 0,
          system: systemPrompt,
          messages: [{ role: 'user', content: query }]
        });
        responseText = (response.content[0] as any).text;
      }
      else if (this.provider === 'openai' && this.openai) {
        const response = await this.openai.chat.completions.create({
          model: this.model,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: query }
          ]
        });
        responseText = response.choices[0].message.content || '{}';
      }

      // Parse the JSON safely
      // Sometimes models wrap json in markdown block even if told not to
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      return parsed as AISearchParams;

    } catch (error) {
      logger.error(`AI Service (${this.provider}) failed to parse search query`, { error, query });
      throw new Error(`AI Search processing failed using provider: ${this.provider}. Ensure API keys and model configuration are correct.`);
    }
  }
  /**
   * Analyzes room data and market context to suggest an optimal daily price.
   */
  async generatePricingSuggestion(roomData: any): Promise<{
    suggestedPrice: number;
    confidenceScore: number;
    reasoning: string;
    marketDemandLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'PEAK';
  }> {
    this.initialize();

    if (!this.isAvailable()) {
      throw new Error('AI service not available. Please configure OPENAI_API_KEY or ANTHROPIC_API_KEY');
    }
    const systemPrompt = `You are an expert AI Real Estate and Short-Term Rental analyst for Hearth Global.
Your job is to analyze the provided room data and suggest an optimal price per night (in USD) to maximize occupancy and revenue.
Respond ONLY with a raw JSON object (no markdown, no backticks, no explanations).

The JSON object MUST conform strictly to this interface:
{
  "suggestedPrice": number, (in USD)
  "confidenceScore": number, (from 0 to 100)
  "reasoning": string, (a 2-3 sentence explanation of why this price was chosen)
  "marketDemandLevel": string (must be "LOW", "MEDIUM", "HIGH", or "PEAK")
}`;

    const query = `Analyze the following property and suggest a price:
Location: ${roomData.address || roomData.city || 'Unknown'}
Property Type: ${roomData.property_type || 'Unknown'}
Bedrooms: ${roomData.bedrooms || 1}
Capacity: ${roomData.capacity || 2} guests
Amenities: ${(roomData.amenities || []).join(', ')}
Category: ${roomData.category || 'Standard'}`;

    try {
      let responseText = '';

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: this.model,
          max_tokens: 500,
          temperature: 0.2, // slight variance for creativity in reasoning
          system: systemPrompt,
          messages: [{ role: 'user', content: query }]
        });
        responseText = (response.content[0] as any).text;
      }
      else if (this.provider === 'openai' && this.openai) {
        const response = await this.openai.chat.completions.create({
          model: this.model,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: query }
          ]
        });
        responseText = response.choices[0].message.content || '{}';
      }

      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      logger.error(`AI Service (${this.provider}) failed to generate pricing`, { error, room_id: roomData.id });
      throw new Error(`Smart Pricing generation failed using provider: ${this.provider}.`);
    }
  }
  /**
   * Analyzes the sentiment of a text review.
   */
  async analyzeReviewSentiment(comment: string): Promise<'POSITIVE' | 'NEUTRAL' | 'NEGATIVE'> {
    if (!comment || comment.trim().length < 5) {
      return 'NEUTRAL'; // Too short to accurately analyze
    }

    this.initialize();

    if (!this.isAvailable()) {
      logger.warn('[AI_SERVICE] AI not available, returning NEUTRAL sentiment');
      return 'NEUTRAL';
    }

    const systemPrompt = `You are a sentiment analysis AI for Hearth Global, a premium short-term rental platform.
Your job is to read a guest review and classify its overall sentiment strictly as "POSITIVE", "NEUTRAL", or "NEGATIVE".
Respond ONLY with the exact word "POSITIVE", "NEUTRAL", or "NEGATIVE". Do not include any punctuation, explanation, or quotes.`;

    try {
      let responseText = '';

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: this.model,
          max_tokens: 10,
          temperature: 0,
          system: systemPrompt,
          messages: [{ role: 'user', content: comment }]
        });
        responseText = (response.content[0] as any).text.trim().toUpperCase();
      }
      else if (this.provider === 'openai' && this.openai) {
        const response = await this.openai.chat.completions.create({
          model: this.model,
          temperature: 0,
          max_tokens: 10,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: comment }
          ]
        });
        responseText = (response.choices[0].message.content || '').trim().toUpperCase();
      }

      if (['POSITIVE', 'NEGATIVE', 'NEUTRAL'].includes(responseText)) {
        return responseText as 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
      }

      logger.warn(`AI sentiment returned unexpected value: ${responseText}, defaulting to NEUTRAL`);
      return 'NEUTRAL';
    } catch (error) {
      logger.error(`AI Service (${this.provider}) failed to analyze sentiment`, { error, comment });
      return 'NEUTRAL'; // Graceful fallback
    }
  }
  /**
   * Analyses a host's listing and returns actionable optimization tips.
   */
  async analyzeListingForTips(listing: {
    title: string;
    description?: string;
    location: string;
    price_per_night: number;
    category?: string;
    amenities?: string[];
    capacity?: number;
    avg_rating?: number;
    total_reviews?: number;
    image_count?: number;
  }): Promise<{
    overallScore: number;
    tips: Array<{ category: string; title: string; description: string; priority: 'HIGH' | 'MEDIUM' | 'LOW' }>;
  }> {
    this.initialize();

    if (!this.isAvailable()) {
      logger.warn('[AI_SERVICE] AI not available, returning fallback tips');
      return this.getFallbackTips();
    }
    const systemPrompt = `You are a short-term rental optimization expert for Hearth, Kenya's premier property rental platform.
Analyze the provided listing data and return a JSON object with:
1. overallScore: a score from 0-100 representing how optimized the listing is
2. tips: an array of up to 5 specific, actionable improvement tips

Each tip must have:
- category: one of "Photos", "Description", "Pricing", "Amenities", "Availability", "Title", "Location"
- title: short title (max 8 words)
- description: specific, actionable advice (1-2 sentences max, Kenya-market relevant)
- priority: "HIGH", "MEDIUM", or "LOW"

Respond ONLY with raw valid JSON. No markdown, no backticks, no explanation.`;

    const userContent = JSON.stringify(listing);

    try {
      let responseText = '';

      if (this.provider === 'anthropic' && this.anthropic) {
        const response = await this.anthropic.messages.create({
          model: this.model,
          max_tokens: 600,
          temperature: 0.3,
          system: systemPrompt,
          messages: [{ role: 'user', content: userContent }]
        });
        responseText = (response.content[0] as any).text.trim();
      } else if (this.provider === 'openai' && this.openai) {
        const response = await this.openai.chat.completions.create({
          model: this.model,
          temperature: 0.3,
          max_tokens: 600,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent }
          ]
        });
        responseText = (response.choices[0].message.content || '').trim();
      }

      const clean = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(clean);
    } catch (error) {
      logger.error(`AI listing analysis failed`, { error });
      return this.getFallbackTips();
    }
  }

  /**
   * Get fallback tips when AI is not available
   */
  private getFallbackTips() {
    return {
      overallScore: 65,
      tips: [
        { category: 'Photos', title: 'Add more high-quality photos', description: 'Listings with 10+ professional photos get 40% more bookings. Cover all rooms, amenities, and the surrounding area.', priority: 'HIGH' as const },
        { category: 'Description', title: 'Write a compelling description', description: 'Highlight what makes your property unique for Nairobi guests — proximity to CBD, safe neighborhood, or premium amenities.', priority: 'HIGH' as const },
        { category: 'Pricing', title: 'Review your nightly rate', description: 'Use the Smart Pricing tool to ensure your rate is competitive with similar listings in your area.', priority: 'MEDIUM' as const },
      ],
    };
  }
}

let aiServiceInstance: AIService | null = null;

export const aiService = {
  get instance() {
    if (!aiServiceInstance) {
      aiServiceInstance = new AIService();
    }
    return aiServiceInstance;
  },
  parseSearchQuery: (query: string) => aiService.instance.parseSearchQuery(query),
  generatePricingSuggestion: (roomData: any) => aiService.instance.generatePricingSuggestion(roomData),
  analyzeReviewSentiment: (comment: string) => aiService.instance.analyzeReviewSentiment(comment),
  analyzeListingForTips: (listing: any) => aiService.instance.analyzeListingForTips(listing),
  isAvailable: () => aiService.instance.isAvailable(),
};
