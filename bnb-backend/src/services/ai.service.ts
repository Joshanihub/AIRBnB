import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import logger from '../utils/logger';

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

  constructor() {
    this.provider = (process.env.AI_PROVIDER as 'anthropic' | 'openai') || 'openai';
    
    if (this.provider === 'anthropic') {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY || '',
      });
      // Default to Claude 3.5 Sonnet latest if not specified
      this.model = process.env.AI_MODEL || 'claude-3-5-sonnet-latest';
    } else {
      // Setup OpenAI client (also compatible with open-source/local models via OPENAI_BASE_URL)
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || '',
        baseURL: process.env.OPENAI_BASE_URL, // e.g., for Groq, Local Ollama, DeepSeek, etc.
      });
      // Default to GPT-4o if not specified
      this.model = process.env.AI_MODEL || 'gpt-4o';
    }
  }

  /**
   * Parses a natural language search query using the configured AI provider into structured database filters.
   */
  async parseSearchQuery(query: string): Promise<AISearchParams> {
    const systemPrompt = `You are an AI search assistant for AIRBnB Global. 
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
    const systemPrompt = `You are an expert AI Real Estate and Short-Term Rental analyst for AIRBnB Global.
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
      logger.error(`AI Service (${this.provider}) failed to generate pricing`, { error, roomId: roomData.id });
      throw new Error(`Smart Pricing generation failed using provider: ${this.provider}.`);
    }
  }
}

export const aiService = new AIService();
