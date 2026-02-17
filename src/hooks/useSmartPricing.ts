"use client";

import { useState, useEffect, useCallback } from 'react';

interface PricingFactors {
  demand: number;
  competition: number;
  seasonality: number;
  events: number;
  weather: number;
  dayOfWeek: number;
  timeOfYear: number;
}

interface PropertyData {
  id: string;
  basePrice: number;
  location: {
    city: string;
    country: string;
    coordinates: { lat: number; lng: number };
  };
  capacity: {
    guests: number;
    bedrooms: number;
    bathrooms: number;
  };
  amenities: string[];
  historicalData: {
    bookings: number;
    averagePrice: number;
    occupancyRate: number;
  };
  marketData: {
    averagePrice: number;
    competitorPrices: number[];
    demandLevel: number;
  };
}

interface PricingInsight {
  suggestedPrice: number;
  confidence: number;
  reasoning: string;
  factors: PricingFactors;
  potentialRevenue: number;
  timeframe: string;
}

interface SmartPricingConfig {
  enabled: boolean;
  minPrice: number;
  maxPrice: number;
  aggressiveness: 'conservative' | 'moderate' | 'aggressive';
  autoApply: boolean;
  factors: {
    demand: number;
    competition: number;
    seasonality: number;
    events: number;
    weather: number;
  };
}

export const useSmartPricing = (property: PropertyData, config: SmartPricingConfig) => {
  const [insight, setInsight] = useState<PricingInsight | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [historicalPerformance, setHistoricalPerformance] = useState({
    accuracy: 0,
    revenueIncrease: 0,
    occupancyChange: 0
  });

  const calculateDemandFactor = useCallback((location: string, date: Date): number => {
    // Simulate demand calculation based on location and date
    const dayOfWeek = date.getDay();
    const month = date.getMonth();
    
    // Weekend demand
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.3 : 1.0;
    
    // Seasonal demand (simplified)
    const seasonalMultiplier = month >= 5 && month <= 8 ? 1.4 : // Summer
                              month >= 11 || month <= 1 ? 1.2 : // Winter holidays
                              1.0; // Regular season
    
    // Location-based demand (simplified)
    const locationMultiplier = location.toLowerCase().includes('beach') ? 1.3 :
                           location.toLowerCase().includes('downtown') ? 1.2 :
                           location.toLowerCase().includes('mountain') ? 1.1 :
                           1.0;
    
    return weekendMultiplier * seasonalMultiplier * locationMultiplier;
  }, []);

  const calculateCompetitionFactor = useCallback((competitorPrices: number[], basePrice: number): number => {
    if (competitorPrices.length === 0) return 1.0;
    
    const averageCompetitorPrice = competitorPrices.reduce((sum, price) => sum + price, 0) / competitorPrices.length;
    const priceDifference = basePrice - averageCompetitorPrice;
    
    // If we're significantly higher than competition, suggest lower price
    if (priceDifference > averageCompetitorPrice * 0.2) {
      return 0.8;
    }
    
    // If we're significantly lower than competition, suggest higher price
    if (priceDifference < -averageCompetitorPrice * 0.2) {
      return 1.2;
    }
    
    return 1.0;
  }, []);

  const calculateSeasonalityFactor = useCallback((date: Date, historicalData: any): number => {
    const month = date.getMonth();
    
    // Use historical data to adjust for seasonality
    const seasonalAdjustment = historicalData?.seasonalPatterns?.[month] || 1.0;
    
    return seasonalAdjustment;
  }, []);

  const calculateEventsFactor = useCallback((location: string, date: Date): number => {
    // Simulate events detection (in real implementation, this would query an events API)
    const events = [
      { name: 'Music Festival', date: new Date('2024-07-15'), impact: 1.5 },
      { name: 'Sports Championship', date: new Date('2024-06-01'), impact: 1.3 },
      { name: 'Holiday Weekend', date: new Date('2024-12-25'), impact: 1.4 }
    ];
    
    const nearbyEvents = events.filter(event => {
      const daysDiff = Math.abs((event.date.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= 7; // Events within 7 days
    });
    
    if (nearbyEvents.length === 0) return 1.0;
    
    // Return the highest impact from nearby events
    return Math.max(...nearbyEvents.map(event => event.impact));
  }, []);

  const calculateWeatherFactor = useCallback((location: string, date: Date): number => {
    // Simulate weather impact (in real implementation, this would query a weather API)
    const month = date.getMonth();
    
    // Good weather months (May-September) generally increase demand
    if (month >= 4 && month <= 8) {
      return 1.1;
    }
    
    // Bad weather months might decrease demand for outdoor properties
    if (month >= 11 || month <= 2) {
      return location.toLowerCase().includes('outdoor') ? 0.9 : 1.0;
    }
    
    return 1.0;
  }, []);

  const calculateOptimalPrice = useCallback((
    basePrice: number,
    factors: PricingFactors,
    config: SmartPricingConfig
  ): { price: number; confidence: number } => {
    // Apply aggressiveness multiplier
    const aggressivenessMultiplier = config.aggressiveness === 'conservative' ? 0.8 :
                                   config.aggressiveness === 'moderate' ? 1.0 :
                                   config.aggressiveness === 'aggressive' ? 1.2 : 1.0;
    
    // Calculate weighted price adjustment
    const demandWeight = config.factors.demand;
    const competitionWeight = config.factors.competition;
    const seasonalityWeight = config.factors.seasonality;
    const eventsWeight = config.factors.events;
    const weatherWeight = config.factors.weather;
    
    const totalWeight = demandWeight + competitionWeight + seasonalityWeight + eventsWeight + weatherWeight;
    
    const demandAdjustment = (factors.demand - 1) * demandWeight / totalWeight;
    const competitionAdjustment = (factors.competition - 1) * competitionWeight / totalWeight;
    const seasonalityAdjustment = (factors.seasonality - 1) * seasonalityWeight / totalWeight;
    const eventsAdjustment = (factors.events - 1) * eventsWeight / totalWeight;
    const weatherAdjustment = (factors.weather - 1) * weatherWeight / totalWeight;
    
    const totalAdjustment = (1 + demandAdjustment + competitionAdjustment + 
                            seasonalityAdjustment + eventsAdjustment + weatherAdjustment) * aggressivenessMultiplier;
    
    let suggestedPrice = basePrice * totalAdjustment;
    
    // Apply min/max constraints
    suggestedPrice = Math.max(config.minPrice, Math.min(config.maxPrice, suggestedPrice));
    
    // Calculate confidence based on factor variance
    const factorVariance = Math.abs(factors.demand - 1) + Math.abs(factors.competition - 1) + 
                           Math.abs(factors.seasonality - 1) + Math.abs(factors.events - 1) + 
                           Math.abs(factors.weather - 1);
    
    const confidence = Math.max(0.5, Math.min(0.95, 1 - (factorVariance / 10)));
    
    return { price: suggestedPrice, confidence };
  }, []);

  const generateReasoning = useCallback((factors: PricingFactors): string => {
    const reasons: string[] = [];
    
    if (factors.demand > 1.1) {
      reasons.push('High demand detected in the area');
    } else if (factors.demand < 0.9) {
      reasons.push('Lower demand expected');
    }
    
    if (factors.competition > 1.1) {
      reasons.push('Competitor pricing suggests higher rates');
    } else if (factors.competition < 0.9) {
      reasons.push('Competitive pricing environment');
    }
    
    if (factors.seasonality > 1.1) {
      reasons.push('Peak season pricing adjustment');
    } else if (factors.seasonality < 0.9) {
      reasons.push('Off-season discount applied');
    }
    
    if (factors.events > 1.1) {
      reasons.push('Local events driving demand');
    }
    
    if (factors.weather > 1.1) {
      reasons.push('Favorable weather conditions');
    }
    
    return reasons.join(', ');
  }, []);

  const calculatePricing = useCallback(async () => {
    if (!config.enabled || !property) return;
    
    setIsCalculating(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const currentDate = new Date();
      
      // Calculate all factors
      const demand = calculateDemandFactor(property.location.city, currentDate);
      const competition = calculateCompetitionFactor(property.marketData.competitorPrices, property.basePrice);
      const seasonality = calculateSeasonalityFactor(currentDate, property.historicalData);
      const events = calculateEventsFactor(property.location.city, currentDate);
      const weather = calculateWeatherFactor(property.location.city, currentDate);
      
      const factors: PricingFactors = {
        demand,
        competition,
        seasonality,
        events,
        weather,
        dayOfWeek: currentDate.getDay() === 0 || currentDate.getDay() === 6 ? 1.2 : 1.0,
        timeOfYear: (currentDate.getMonth() + 1) / 12
      };
      
      // Calculate optimal price
      const { price: suggestedPrice, confidence } = calculateOptimalPrice(property.basePrice, factors, config);
      
      // Calculate potential revenue
      const potentialRevenue = (suggestedPrice - property.basePrice) * 30; // Assume 30 days/month
      
      const reasoning = generateReasoning(factors);
      
      const newInsight: PricingInsight = {
        suggestedPrice,
        confidence,
        reasoning,
        factors,
        potentialRevenue,
        timeframe: 'Next 30 days'
      };
      
      setInsight(newInsight);
      
      // Auto-apply if configured
      if (config.autoApply && confidence > 0.8) {
        // In real implementation, this would call the pricing API
        console.log('Auto-applying smart pricing:', newInsight);
      }
      
    } catch (error) {
      console.error('Error calculating smart pricing:', error);
    } finally {
      setIsCalculating(false);
    }
  }, [property, config, calculateDemandFactor, calculateCompetitionFactor, calculateSeasonalityFactor, calculateEventsFactor, calculateWeatherFactor, calculateOptimalPrice, generateReasoning]);

  const applyPricing = useCallback(async () => {
    if (!insight) return;
    
    try {
      // Simulate API call to update pricing
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update historical performance (in real implementation, this would come from backend)
      setHistoricalPerformance(prev => ({
        accuracy: (prev.accuracy + insight.confidence) / 2,
        revenueIncrease: prev.revenueIncrease + (insight.potentialRevenue / 100),
        occupancyChange: prev.occupancyChange + 2.5
      }));
      
      console.log('Applied smart pricing:', insight);
    } catch (error) {
      console.error('Error applying smart pricing:', error);
    }
  }, [insight]);

  const rejectPricing = useCallback(() => {
    if (!insight) return;
    
    setInsight(null);
    console.log('Rejected smart pricing suggestion');
  }, [insight]);

  // Auto-calculate when dependencies change
  useEffect(() => {
    if (config.enabled && property) {
      calculatePricing();
    }
  }, [property, config, calculatePricing]);

  return {
    insight,
    isCalculating,
    historicalPerformance,
    calculatePricing,
    applyPricing,
    rejectPricing,
    refreshPricing: calculatePricing
  };
};

export default useSmartPricing;
