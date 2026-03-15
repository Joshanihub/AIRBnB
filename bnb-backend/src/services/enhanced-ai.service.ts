/**
 * Enhanced AI Service with Real OpenAI API Integration
 * Intelligent recommendations, translations, and insights
 */

import { OpenAI } from 'openai';
import { PrismaClient, AIFeatureType, AIFeatureStatus, FraudAlertType, FraudSeverity, PricingInsightType, PricingInsightStatus, FraudAlertStatus } from '@prisma/client';
import { CacheService } from './cache.service';
import { NotificationService } from './notification.service';
import logger from '../utils/logger';
import { enhancedTranslationService } from './enhanced-translation.service';

const prisma = new PrismaClient();
const cacheService = new CacheService();
const notificationService = new NotificationService();

// OpenAI configuration
const openaiConfig = {
  apiKey: process.env.OPENAI_API_KEY,
  model: 'gpt-4-turbo-preview',
  maxTokens: 4000,
  temperature: 0.7,
  organization: process.env.OPENAI_ORG_ID,
};

export class EnhancedAIService {
  private openai: OpenAI;
  private cacheService: CacheService;
  private notificationService: NotificationService;

  constructor() {
    this.openai = new OpenAI(openaiConfig);
    this.cacheService = cacheService;
    this.notificationService = notificationService;
  }

  /**
   * Generate intelligent property descriptions
   */
  async generatePropertyDescription(property: any): Promise<string> {
    const cacheKey = `ai:property_desc:${property.id}`;
    const cached = await this.cacheService.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    try {
      const prompt = `
        As an expert real estate copywriter, generate a compelling and detailed property description for the following property:

        Property Details:
        - Title: ${property.name || 'Beautiful Property'}
        - Type: ${property.category || 'Vacation Rental'}
        - Location: ${property.address || 'Prime Location'}
        - Bedrooms: ${property.bedrooms || 'Not specified'}
        - Bathrooms: ${property.bathrooms || 'Not specified'}
        - Amenities: ${property.amenities?.join(', ') || 'Standard amenities'}
        - Price: $${property.price_per_night || 'Competitive pricing'}
        - Size: ${property.square_feet || 'Generous space'}
        
        Requirements:
        - Make it sound luxurious and inviting
        - Highlight unique features and benefits
        - Use persuasive language that drives bookings
        - Include practical details about the neighborhood
        - Mention proximity to attractions if available
        - Create a sense of place and experience
        - Keep it between 150-200 words
        - Use SEO best practices for vacation rentals
        - Include relevant keywords for search visibility
        
        Format:
        - Start with an engaging headline
        - Follow with 2-3 paragraphs of description
        - End with a compelling call-to-action
        - Use bullet points for key features
      `;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert real estate copywriter. Generate compelling property descriptions that drive bookings.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 3000,
        temperature: 0.7,
      });

      const description = completion.choices[0]?.message?.content || 'A beautiful property perfect for your next getaway.';
      
      // Cache for 24 hours
      await this.cacheService.set(cacheKey, description, 86400);
      
      return description;
    } catch (error: any) {
      logger.error('Failed to generate property description', {
        error: error.message,
        propertyId: property.id
      });
      return 'A beautiful property perfect for your next getaway.';
    }
  }

  /**
   * Generate personalized property recommendations
   */
  async generatePropertyRecommendations(userId: number, preferences: any = {}): Promise<any[]> {
    try {
      // Get user's booking history and preferences
      const userBookings = await prisma.booking.findMany({
        where: { user_id: userId },
        include: {
          Room: {
            select: {
              id: true,
              category: true,
              address: true,
              price_per_night: true
            }
          }
        },
        orderBy: { created_at: 'desc' },
        take: 10
      });

      // Analyze user preferences
      const preferredCategories = preferences.categories || [];
      const priceRange = preferences.priceRange || { min: 50, max: 500 };
      const preferredLocations = preferences.locations || [];

      // Generate AI-powered recommendations
      const prompt = `
        Based on the user's booking history, generate personalized property recommendations:
        
        User Preferences:
        - Preferred categories: ${preferredCategories.join(', ')}
        - Price range: $${priceRange.min} - $${priceRange.max}
        - Preferred locations: ${preferredLocations.join(', ')}
        
        Recent Bookings Analysis:
        ${userBookings.map(booking => 
          booking.Room ? `- ${booking.Room.category} in ${booking.Room.address} ($${booking.Room.price_per_night}/night)` : '- Booking details unavailable'
        ).join('\n')}
        
        Requirements:
        - Generate 5-10 personalized recommendations
        - Consider user's booking patterns and preferences
        - Include properties that match their preferred categories and locations
        - Stay within their price range
        - Prioritize highly-rated properties
        - Consider seasonal trends and local events
        - Include a mix of different property types
        - For each recommendation, provide:
          * Property ID and title
          * Reason for recommendation (personalized explanation)
          * Key features and amenities
          - Price and location
          - How it matches their preferences
          - A brief "why you'll love it" statement
        
        Format as JSON array with objects containing: id, title, reason, features, price, location, whyYoullLoveIt
      `;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert travel recommendation engine. Generate personalized property recommendations based on user history and preferences.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.8,
        response_format: { type: 'json_object' }
      });

      const recommendations = JSON.parse(completion.choices[0]?.message?.content || '[]');
      
      return recommendations;
    } catch (error: any) {
      logger.error('Failed to generate property recommendations', {
        error: error.message,
        userId
      });
      return [];
    }
  }

  /**
   * Dynamic pricing optimization with AI
   */
  async optimizePricing(propertyId: number, marketData: any): Promise<any> {
    try {
      const property = await prisma.room.findUnique({
        where: { id: propertyId },
        include: {
          Booking: {
            select: {
              created_at: true,
              total_amount: true
            }
          }
        }
      });

      if (!property) {
        throw new Error('Property not found');
      }

      const prompt = `
        As an expert pricing strategist, analyze this property and suggest optimal pricing:
        
        Property Details:
        - Title: ${property.name}
        - Current Price: $${property.price_per_night}/night
        - Category: ${property.category}
        - Location: ${property.address}
        - Amenities: ${property.experience_tags?.join(', ') || 'Standard amenities'}
        - Recent Bookings: ${property.Booking?.length || 0} bookings
        - Average Booking Price: $${property.Booking?.length ? property.Booking.reduce((sum: number, b: any) => sum + b.total_amount, 0) / property.Booking.length : 0}
        
        Market Data:
        ${JSON.stringify(marketData, null, 2)}
        
        Analysis Requirements:
        - Analyze local market trends and competitor pricing
        - Consider seasonality, local events, and demand patterns
        - Factor in property features, amenities, and unique selling points
        - Optimize for maximum revenue while maintaining competitiveness
        - Consider occupancy rate and booking patterns
        - Suggest dynamic pricing strategies (weekday vs weekend, seasonal rates)
        - Provide specific price recommendations with confidence scores
        - Include minimum stay requirements and cancellation policies
        
        Output Format:
        {
          "currentPrice": current price,
          "recommendedPrice": optimal price,
          "priceChange": percentage change,
          "confidence": confidence score 0-100,
          "reasoning": detailed explanation,
          "strategies": [array of pricing strategies],
          "marketAnalysis": market insights,
          "projectedRevenue": revenue projection,
          "recommendations": [specific recommendations]
        }
      `;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a pricing expert with deep knowledge of vacation rental markets.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2500,
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const analysis = JSON.parse(completion.choices[0]?.message?.content || '{}');
      
      // Save pricing insight
      await prisma.pricingInsight.create({
        data: {
          property_id: propertyId,
          type: 'price_optimization' as PricingInsightType,
          current_price: property.price_per_night,
          suggested_price: analysis.recommendedPrice,
          confidence: analysis.confidence,
          reasoning: analysis.reasoning,
          factors: analysis.marketAnalysis,
          potential_revenue: analysis.projectedRevenue,
          timeframe: '30_days',
          status: PricingInsightStatus.pending
        }
      });

      return analysis;
    } catch (error: any) {
      logger.error('Failed to optimize pricing', {
        error: error.message,
        propertyId
      });
      throw error;
    }
  }

  /**
   * AI-powered fraud detection
   */
  async detectFraud(bookingId: number): Promise<any> {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          users: { select: { id: true, name: true, email: true } },
          Room: { select: { id: true, name: true, address: true } },
          Payment: { select: { amount: true, created_at: true } }
        }
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      const prompt = `
        Analyze this booking for potential fraud. Consider multiple factors:
        
        Booking Details:
        - ID: ${booking.id}
        - User: ${booking.users.name} (${booking.users.email})
        - Property: ${booking.Room?.name || 'Unknown'} in ${booking.Room?.address || 'Unknown location'}
        - Amount: $${booking.Payment?.amount}
        - Created: ${booking.created_at}
        - Check-in: ${booking.check_in}
        - Check-out: ${booking.check_out}
        - Guest Count: Not specified
        
        User History:
        ${await this.getUserFraudHistory(booking.user_id)}
        
        Risk Factors to Analyze:
        1. Velocity: Unusual booking frequency or pattern
        2. Amount: Suspiciously high or low amounts
        3. Timing: Last-minute bookings, unusual hours
        4. Location: High-risk or new properties
        5. User Profile: New account, low history
        6. Payment: Multiple payment attempts, unusual cards
        7. Behavior: Instant bookings, no browsing history
        8. Device/IP: Multiple devices or locations
        9. Reviews: Fake review patterns
        10. Cancellation: Frequent cancellations
        
        Analysis Required:
        - Calculate fraud risk score (0-100)
        - Identify specific risk factors
        - Provide confidence level
        - Recommend investigation level (low, medium, high, critical)
        - Suggest immediate actions if high risk
        - Include supporting evidence for decision
        
        Output Format:
        {
          "riskScore": 0-100,
          "riskLevel": "low|medium|high|critical",
          "confidence": 0-100,
          "riskFactors": [array of detected risks],
          "analysis": "detailed explanation",
          "recommendations": [immediate actions],
          "investigationPriority": "low|medium|high|critical"
        }
      `;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a fraud detection expert specializing in vacation rental platforms.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      });

      const fraudAnalysis = JSON.parse(completion.choices[0]?.message?.content || '{}');
      
      // Create fraud alert if high risk
      if (fraudAnalysis.riskScore > 70) {
        await this.createFraudAlert({
          user_id: booking.user_id,
          booking_id: bookingId,
          type: FraudAlertType.suspicious_booking,
          severity: FraudSeverity.high,
          confidence: fraudAnalysis.confidence,
          details: fraudAnalysis.analysis,
          metadata: {
            risk_score: fraudAnalysis.riskScore,
            risk_factors: fraudAnalysis.riskFactors
          }
        });
      }

      return fraudAnalysis;
    } catch (error: any) {
      logger.error('Failed to detect fraud', {
        error: error.message,
        bookingId
      });
      throw error;
    }
  }

  /**
   * AI-powered customer support chat
   */
  async generateSupportResponse(message: string, context: any = {}): Promise<string> {
    try {
      const prompt = `
        You are a helpful customer support assistant for a vacation rental platform. 
        Provide a helpful, accurate, and empathetic response to this customer inquiry:
        
        Customer Message: "${message}"
        
        Context: ${JSON.stringify(context)}
        
        Guidelines:
        - Be empathetic and professional
        - Provide accurate information about policies and procedures
        - Offer practical solutions
        - Escalate complex issues appropriately
        - Maintain brand voice (helpful, trustworthy, professional)
        - Keep responses concise but comprehensive
        - Include relevant links to self-service options when helpful
        - If you don't know something, admit it and offer to connect with human agent
        
        Response Format:
        - Friendly greeting
        - Direct answer to the question
        - Additional helpful information if relevant
        - Closing with offer for further assistance
      `;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a customer support expert for a vacation rental platform.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || "Thank you for contacting us. We're here to help!";
    } catch (error: any) {
      logger.error('Failed to generate support response', {
        error: error.message
      });
      return "Thank you for contacting us. We're here to help!";
    }
  }

  /**
   * AI-powered content moderation
   */
  async moderateContent(content: string, contentType: 'listing' | 'message' | 'review' = 'message'): Promise<any> {
    try {
      const moderationPrompts = {
        listing: `
          Analyze this property listing for policy compliance:
          
          Content: "${content}"
          
          Policy Checklist:
          - Prohibited content (weapons, illegal activities, hate speech)
          - Accuracy in descriptions and photos
          - Appropriate pricing and availability
          - No misleading claims or guarantees
          - Proper category selection
          - Contact information accuracy
          - No discriminatory language
          - Compliance with local regulations
          
          Required Actions:
          - Flag any policy violations
          - Suggest improvements for compliance
          - Provide confidence score for policy adherence
          - Recommend specific changes if needed
          
          Output Format:
          {
            "approved": boolean,
            "violations": [array of policy violations],
            "confidence": 0-100,
            "suggestions": [improvement suggestions],
            "autoAction": "approve|reject|flag_for_review"
          }
        `,
        message: `
          Analyze this message for policy compliance:
          
          Content: "${content}"
          
          Policy Checklist:
          - No harassment, hate speech, or threats
          - No spam or promotional content
          - Appropriate language and tone
          - No personal information sharing
          - Respectful communication
          - No fraudulent or deceptive content
          
          Required Actions:
          - Flag inappropriate content
          - Remove or edit policy violations
          - Suggest better communication approaches
          - Provide confidence score
          - Recommend actions if needed
          
          Output Format:
          {
            "approved": boolean,
            "violations": [array of violations],
            "confidence": 0-100,
            "suggestions": [improvement suggestions],
            "autoAction": "approve|flag|remove|edit"
          }
        `,
        review: `
          Analyze this review for authenticity and quality:
          
          Review Content: "${content}"
          
          Quality Assessment:
          - Genuine experience indicators (specific details, balanced tone)
          - Suspicious patterns (generic, fake, overly positive)
          - Consistency with property details
          - Helpfulness and informativeness
          - Language and grammar quality
          
          Required Actions:
          - Verify authenticity of review
          - Flag potentially fake reviews
          - Request additional details if review seems vague
          - Monitor for review manipulation patterns
          - Provide confidence score for authenticity
          
          Output Format:
          {
            "authentic": boolean,
            "confidence": 0-100,
            "concerns": [array of concerns],
            "suggestions": [improvement suggestions],
            "autoAction": "approve|flag|investigate|remove"
          }
        `
      };

      const prompt = moderationPrompts[contentType];
      
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a content moderation expert for vacation rental platforms.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      });

      const moderation = JSON.parse(completion.choices[0]?.message?.content || '{}');
      
      // Auto-moderate content based on confidence
      if (moderation.confidence > 80) {
        if (moderation.autoAction === 'reject') {
          return { approved: false, reason: 'Content rejected by AI moderation' };
        }
        if (moderation.autoAction === 'flag_for_review') {
          return { approved: true, flagged: true, reason: 'Content flagged for manual review' };
        }
      }

      return moderation;
    } catch (error: any) {
      logger.error('Failed to moderate content', {
        error: error.message,
        contentType
      });
      return { approved: true, error: error.message };
    }
  }

  /**
   * Helper method to get user fraud history
   */
  private async getUserFraudHistory(userId: number): Promise<string> {
    const recentBookings = await prisma.booking.findMany({
      where: { user_id: userId },
      include: {
        Room: true
      },
      orderBy: { created_at: 'desc' },
      take: 20
    });

    const fraudAlerts = await prisma.fraudAlert.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 10
    });

    return `
      Recent Bookings:
      ${recentBookings.map(booking => `- ${booking.Room?.name || 'Unknown'} in ${booking.Room?.address || 'Unknown location'} ($${booking.total_amount}/night)`).join('\n')}

      Fraud Alerts:
      ${fraudAlerts.map(alert => `- ${alert.type} on ${alert.created_at}`)}
    `;
  }

  /**
   * Create fraud alert
   */
  private async createFraudAlert(alertData: any): Promise<void> {
    try {
      await prisma.fraudAlert.create({
        data: alertData
      });

      // Send notification to admins
      await this.notificationService.create({
        userId: alertData.user_id.toString(),
        type: 'fraud_alert',
        title: 'Fraud Alert',
        message: `Suspicious activity detected: ${alertData.type}`,
        actionUrl: '/admin/fraud-alerts'
      });

      logger.warn('Fraud alert created', {
        alertId: alertData.id,
        userId: alertData.user_id,
        type: alertData.type
      });
    } catch (error: any) {
      logger.error('Failed to create fraud alert', {
        error: error.message,
        alertData
      });
    }
  }

  /**
   * Get AI usage statistics
   */
  async getAIUsageStats(): Promise<any> {
    try {
      const [
        totalFeatures,
        activeFeatures,
        totalAlerts,
        pendingAlerts,
        resolvedAlerts,
        totalInsights,
        pendingInsights,
        appliedInsights
      ] = await Promise.all([
        prisma.aIFeature.count(),
        prisma.aIFeature.count({ where: { status: AIFeatureStatus.active } }),
        prisma.fraudAlert.count(),
        prisma.fraudAlert.count({ where: { status: FraudAlertStatus.pending } }),
        prisma.fraudAlert.count({ where: { status: FraudAlertStatus.resolved } }),
        prisma.pricingInsight.count(),
        prisma.pricingInsight.count({ where: { status: PricingInsightStatus.pending } }),
        prisma.pricingInsight.count({ where: { status: PricingInsightStatus.applied } })
      ]);

      return {
        features: {
          total: totalFeatures,
          active: activeFeatures,
          inactive: totalFeatures - activeFeatures
        },
        fraudAlerts: {
          total: totalAlerts,
          pending: pendingAlerts,
          resolved: resolvedAlerts,
          investigating: totalAlerts - pendingAlerts - resolvedAlerts
        },
        insights: {
          total: totalInsights,
          pending: pendingInsights,
          applied: appliedInsights,
          rejected: totalInsights - pendingInsights - appliedInsights
        },
        usage: {
          apiCalls: 0, // Would track actual API calls
          tokensUsed: 0,
          averageResponseTime: 0
        }
      };
    } catch (error: any) {
      logger.error('Failed to get AI usage stats', {
        error: error.message
      });
      return {
        features: { total: 0, active: 0 },
        fraudAlerts: { total: 0, pending: 0, resolved: 0 },
        insights: { total: 0, pending: 0, applied: 0 }
      };
    }
  }
}

const enhancedAIService = new EnhancedAIService();
export default enhancedAIService;
