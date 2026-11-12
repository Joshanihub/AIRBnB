/**
 * Property management intelligence system
 * Smart property optimization, automated insights, and AI-driven management
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Settings,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Zap,
  Shield,
  Users,
  DollarSign,
  Calendar,
  Star,
  Home,
  Camera,
  Wrench,
  Lightbulb,
  Clock,
  MapPin,
} from 'lucide-react-native';

// =============================================================================
// AI PROPERTY MANAGEMENT CONTEXT
// =============================================================================
const AIPropertyContext = createContext();

// =============================================================================
// AI PROPERTY TYPES
// =============================================================================
export const AI_FEATURES = {
  SMART_PRICING: 'smart_pricing',
  DEMAND_PREDICTION: 'demand_prediction',
  COMPETITIVE_ANALYSIS: 'competitive_analysis',
  PERFORMANCE_OPTIMIZATION: 'performance_optimization',
  GUEST_PREFERENCES: 'guest_preferences',
  MAINTENANCE_PREDICTION: 'maintenance_prediction',
  REVENUE_OPTIMIZATION: 'revenue_optimization',
  MARKET_INSIGHTS: 'market_insights',
  AUTOMATED_REPORTING: 'automated_reporting',
};

export const INSIGHT_TYPES = {
  PRICING: 'pricing',
  OCCUPANCY: 'occupancy',
  REVENUE: 'revenue',
  COMPETITION: 'competition',
  MAINTENANCE: 'maintenance',
  GUEST_SATISFACTION: 'guest_satisfaction',
  MARKET_TRENDS: 'market_trends',
};

// =============================================================================
// AI PROPERTY REDUCER
// =============================================================================
const aiPropertyReducer = (state, action) => {
  switch (action.type) {
    case 'SET_PROPERTY_DATA':
      return {
        ...state,
        propertyData: action.payload,
      };
    
    case 'SET_INSIGHTS':
      return {
        ...state,
        insights: { ...state.insights, [action.payload.type]: action.payload.data },
      };
    
    case 'SET_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: action.payload,
      };
    
    case 'SET_ANALYTICS':
      return {
        ...state,
        analytics: action.payload,
      };
    
    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_PERFORMANCE_SCORE':
      return {
        ...state,
        performanceScore: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// AI PROPERTY PROVIDER
// =============================================================================
export const AIPropertyProvider = ({ children }) => {
  const [state, dispatch] = useReducer(aiPropertyReducer, {
    propertyData: null,
    insights: {},
    recommendations: [],
    analytics: {},
    isProcessing: false,
    error: null,
    settings: {
      enableSmartPricing: true,
      enableDemandPrediction: true,
      enableCompetitiveAnalysis: true,
      enablePerformanceOptimization: true,
      autoOptimization: true,
      reportFrequency: 'weekly',
      alertThresholds: {
        occupancy: 0.7,
        revenue: 0.8,
        guestSatisfaction: 4.0,
        maintenance: 0.8,
      },
    },
    performanceScore: 0,
  });

  // Analyze property performance
  const analyzePropertyPerformance = useCallback(async (propertyId) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Get property data
      const propertyData = await getPropertyData(propertyId);
      dispatch({ type: 'SET_PROPERTY_DATA', payload: propertyData });

      // Generate AI insights
      const insights = await generateAIInsights(propertyData);
      
      Object.keys(insights).forEach(type => {
        dispatch({
          type: 'SET_INSIGHTS',
          payload: { type, data: insights[type] }
        });
      });

      // Generate recommendations
      const recommendations = await generateRecommendations(propertyData, insights);
      dispatch({ type: 'SET_RECOMMENDATIONS', payload: recommendations });

      // Calculate performance score
      const score = calculatePerformanceScore(insights);
      dispatch({ type: 'SET_PERFORMANCE_SCORE', payload: score });

      return { insights, recommendations, score };
    } catch (error) {
      console.error('Error analyzing property performance:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Generate AI insights
  const generateAIInsights = useCallback(async (propertyData) => {
    const insights = {};

    // Pricing insights
    insights[INSIGHT_TYPES.PRICING] = await generatePricingInsights(propertyData);
    
    // Occupancy insights
    insights[INSIGHT_TYPES.OCCUPANCY] = await generateOccupancyInsights(propertyData);
    
    // Revenue insights
    insights[INSIGHT_TYPES.REVENUE] = await generateRevenueInsights(propertyData);
    
    // Competition insights
    insights[INSIGHT_TYPES.COMPETITION] = await generateCompetitionInsights(propertyData);
    
    // Maintenance insights
    insights[INSIGHT_TYPES.MAINTENANCE] = await generateMaintenanceInsights(propertyData);
    
    // Guest satisfaction insights
    insights[INSIGHT_TYPES.GUEST_SATISFACTION] = await generateGuestSatisfactionInsights(propertyData);
    
    // Market trends insights
    insights[INSIGHT_TYPES.MARKET_TRENDS] = await generateMarketTrendsInsights(propertyData);

    return insights;
  }, []);

  // Pricing insights
  const generatePricingInsights = async (propertyData) => {
    const currentPrice = propertyData.price || 100;
    const marketRate = propertyData.marketRate || 120;
    const occupancyRate = propertyData.occupancyRate || 0.75;
    
    // AI pricing analysis
    const optimalPrice = calculateOptimalPrice(propertyData);
    const priceElasticity = calculatePriceElasticity(propertyData);
    const competitorPricing = await getCompetitorPricing(propertyData.location);
    
    return {
      currentPrice,
      optimalPrice,
      marketRate,
      priceGap: currentPrice - marketRate,
      elasticity: priceElasticity,
      competitorAverage: competitorPricing.average,
      competitorRange: competitorPricing.range,
      recommendations: [
        optimalPrice > currentPrice ? 'Consider increasing price to maximize revenue' : null,
        priceElasticity > 0.5 ? 'Price sensitive market - be cautious with increases' : null,
        occupancyRate < 0.7 ? 'Lower price to increase occupancy' : null,
      ].filter(Boolean),
      confidence: 0.85,
    };
  };

  // Occupancy insights
  const generateOccupancyInsights = async (propertyData) => {
    const currentOccupancy = propertyData.occupancyRate || 0.75;
    const historicalData = await getHistoricalOccupancy(propertyData.id);
    seasonalPatterns = await getSeasonalPatterns(propertyData.location);
    marketDemand = await getMarketDemand(propertyData.location);
    
    // Predict future occupancy
    const predictedOccupancy = predictOccupancy(historicalData, seasonalPatterns, marketDemand);
    
    return {
      currentOccupancy,
      predictedOccupancy,
      trend: predictedOccupancy > currentOccupancy ? 'increasing' : 'decreasing',
      seasonalImpact: seasonalPatterns.impact,
      marketDemand,
      recommendations: [
        predictedOccupancy < 0.6 ? 'Consider marketing campaigns to boost occupancy' : null,
        seasonalPatterns.peakSeason ? 'Prepare for high demand period' : null,
        marketDemand > 0.8 ? 'Opportunity to increase prices' : null,
      ].filter(Boolean),
      confidence: 0.8,
    };
  };

  // Revenue insights
  const generateRevenueInsights = async (propertyData) => {
    const currentRevenue = propertyData.monthlyRevenue || 3000;
    const potentialRevenue = calculatePotentialRevenue(propertyData);
    const revenueGrowth = calculateRevenueGrowth(propertyData);
    
    return {
      currentRevenue,
      potentialRevenue,
      growthRate: revenueGrowth,
      optimizationOpportunity: potentialRevenue - currentRevenue,
      recommendations: [
        potentialRevenue > currentRevenue * 1.2 ? 'Significant revenue opportunity' : null,
        revenueGrowth < 0 ? 'Revenue declining - investigate causes' : null,
        currentRevenue < 2000 ? 'Below average revenue - consider improvements' : null,
      ].filter(Boolean),
      confidence: 0.9,
    };
  };

  // Competition insights
  const generateCompetitionInsights = async (propertyData) => {
    const competitors = await getCompetitors(propertyData.location);
    const competitivePosition = analyzeCompetitivePosition(propertyData, competitors);
    
    return {
      competitorCount: competitors.length,
      averagePrice: competitors.reduce((sum, c) => sum + c.price, 0) / competitors.length,
      averageOccupancy: competitors.reduce((sum, c) => sum + c.occupancyRate, 0) / competitors.length,
      averageRating: competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length,
      position: competitivePosition,
      recommendations: [
        competitivePosition === 'below_average' ? 'Improve property to compete better' : null,
        competitors.length > 10 ? 'Highly competitive market - differentiate strongly' : null,
        competitivePosition === 'leader' ? 'Maintain excellence and consider premium pricing' : null,
      ].filter(Boolean),
      confidence: 0.75,
    };
  };

  // Maintenance insights
  const generateMaintenanceInsights = async (propertyData) => {
    const maintenanceHistory = await getMaintenanceHistory(propertyData.id);
    const upcomingMaintenance = predictMaintenanceNeeds(propertyData, maintenanceHistory);
    
    return {
      lastMaintenance: maintenanceHistory.lastDate,
      maintenanceFrequency: maintenanceHistory.frequency,
      upcomingNeeds: upcomingMaintenance,
      predictedCost: calculateMaintenanceCost(upcomingMaintenance),
      recommendations: [
        upcomingMaintenance.length > 3 ? 'Multiple maintenance tasks upcoming' : null,
        maintenanceHistory.frequency > 4 ? 'Consider preventive maintenance program' : null,
        upcomingMaintenance.some(m => m.priority === 'high') ? 'Urgent maintenance required' : null,
      ].filter(Boolean),
      confidence: 0.8,
    };
  };

  // Guest satisfaction insights
  const generateGuestSatisfactionInsights = async (propertyData) => {
    const reviews = await getGuestReviews(propertyData.id);
    const satisfactionScore = calculateSatisfactionScore(reviews);
    const commonIssues = extractCommonIssues(reviews);
    
    return {
      currentRating: propertyData.rating || 4.5,
      satisfactionScore,
      reviewCount: reviews.length,
      commonIssues,
      improvementAreas: identifyImprovementAreas(reviews),
      recommendations: [
        satisfactionScore < 4.0 ? 'Focus on improving guest experience' : null,
        commonIssues.length > 3 ? 'Address common guest complaints' : null,
        reviews.length < 10 ? 'Encourage more reviews to build trust' : null,
      ].filter(Boolean),
      confidence: 0.85,
    };
  };

  // Market trends insights
  const generateMarketTrendsInsights = async (propertyData) => {
    const marketTrends = await getMarketTrends(propertyData.location);
    const seasonalTrends = await getSeasonalTrends(propertyData.location);
    demandForecast = await getDemandForecast(propertyData.location);
    
    return {
      currentMarket: marketTrends.current,
      trends: marketTrends.trends,
      seasonalImpact: seasonalTrends.impact,
      demandForecast,
      recommendations: [
        demandForecast.trend === 'increasing' ? 'Opportunity for price increases' : null,
        seasonalTrends.peakSeason ? 'Prepare for high demand period' : null,
        marketTrends.trends.includes('remote_work') ? 'Target remote workers' : null,
      ].filter(Boolean),
      confidence: 0.7,
    };
  };

  // Generate recommendations
  const generateRecommendations = useCallback(async (propertyData, insights) => {
    const recommendations = [];
    
    // Pricing recommendations
    if (insights[INSIGHT_TYPES.PRICING]) {
      const pricingInsights = insights[INSIGHT_TYPES.PRICING];
      if (pricingInsights.optimalPrice > pricingInsights.currentPrice) {
        recommendations.push({
          type: 'pricing',
          title: 'Increase Price',
          description: `Optimal price: $${pricingInsights.optimalPrice}/night`,
          impact: 'high',
          priority: 'high',
          action: 'adjust_price',
        });
      }
    }
    
    // Occupancy recommendations
    if (insights[INSIGHT_TYPES.OCCUPANCY]) {
      const occupancyInsights = insights[INSIGHT_TYPES.OCCUPANCY];
      if (occupancyInsights.predictedOccupancy < 0.6) {
        recommendations.push({
          type: 'marketing',
          title: 'Boost Occupancy',
          description: 'Implement marketing campaigns to increase bookings',
          impact: 'high',
          priority: 'high',
          action: 'marketing_campaign',
        });
      }
    }
    
    // Maintenance recommendations
    if (insights[INSIGHT_TYPES.MAINTENANCE]) {
      const maintenanceInsights = insights[INSIGHTS_TYPES.MAINTENANCE];
      if (maintenanceInsights.upcomingNeeds.some(m => m.priority === 'high')) {
        recommendations.push({
          type: 'maintenance',
          title: 'Urgent Maintenance',
          description: 'High priority maintenance tasks identified',
          impact: 'high',
          priority: 'urgent',
          action: 'schedule_maintenance',
        });
      }
    }
    
    // Guest satisfaction recommendations
    if (insights[INSIGHT_TYPES.GUEST_SATISFACTION]) {
      const satisfactionInsights = insights[INSIGHTS.GUEST_SATISFACTION];
      if (satisfactionInsights.satisfactionScore < 4.0) {
        recommendations.push({
          type: 'experience',
          title: 'Improve Guest Experience',
          description: 'Focus on areas affecting guest satisfaction',
          impact: 'medium',
          priority: 'medium',
          action: 'improve_experience',
        });
      }
    }
    
    return recommendations.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, []);

  // Calculate performance score
  const calculatePerformanceScore = (insights) => {
    let score = 0;
    let weights = 0;
    
    // Pricing score (25%)
    if (insights[INSIGHT_TYPES.PRICING]) {
      const pricingInsights = insights[INSIGHT_TYPES.PRICING];
      score += pricingInsights.confidence * 25;
      weights += 25;
    }
    
    // Occupancy score (25%)
    if (insights[INSIGHT_TYPES.OCCUPANCY]) {
      const occupancyInsights = insights[INSIGHT_TYPES.OCCUPANCY];
      score += occupancyInsights.confidence * 25;
      weights += 25;
    }
    
    // Revenue score (20%)
    if (insights[INSIGHT_TYPES.REVENUE]) {
      const revenueInsights = insights[INSIGHTS.REVENUE];
      score += revenueInsights.confidence * 20;
      weights += 20;
    }
    
    // Guest satisfaction score (20%)
    if (insights[INSIGHTS.GUEST_SATISFACTION]) {
      const satisfactionInsights = insights[INSIGHTS.GUEST_SATISFACTION];
      score += satisfactionInsights.confidence * 20;
      weights += 20;
    }
    
    // Maintenance score (10%)
    if (insights[INSIGHTS.MAINTENANCE]) {
      const maintenanceInsights = insights[INSIGHTS.MAINTENANCE];
      score += maintenanceInsights.confidence * 10;
      weights += 10;
    }
    
    return weights > 0 ? score / weights : 0;
  };

  // Helper functions (simulated)
  const getPropertyData = async (propertyId) => {
    // Simulate fetching property data
    return {
      id: propertyId,
      price: 150,
      marketRate: 120,
      occupancyRate: 0.75,
      monthlyRevenue: 3375,
      rating: 4.5,
      location: 'Downtown',
      amenities: ['WiFi', 'Kitchen', 'AC', 'Parking'],
    };
  };

  const calculateOptimalPrice = (propertyData) => {
    const basePrice = propertyData.price || 100;
    const marketRate = propertyData.marketRate || 120;
    const demandFactor = Math.random() * 0.3 + 0.8;
    return Math.round(basePrice * marketRate * demandFactor);
  };

  const calculatePriceElasticity = (propertyData) => {
    return Math.random() * 0.8 + 0.2; // Simulated elasticity
  };

  const getCompetitorPricing = async (location) => {
    return {
      average: 125,
      range: { min: 80, max: 200 },
    };
  };

  const getHistoricalOccupancy = async (propertyId) => {
    return {
      data: [0.7, 0.75, 0.8, 0.65, 0.72],
      trend: 'stable',
    };
  };

  const getSeasonalPatterns = async (location) => {
    return {
      peakSeason: 'summer',
      impact: 0.3,
    };
  };

  const getMarketDemand = async (location) => {
    return 0.8;
  };

  const predictOccupancy = (historical, seasonal, demand) => {
    return Math.random() * 0.3 + 0.6;
  };

  const calculatePotentialRevenue = (propertyData) => {
    return propertyData.monthlyRevenue * 1.2;
  };

  const calculateRevenueGrowth = (propertyData) => {
    return Math.random() * 0.2 - 0.1;
  };

  const getCompetitors = async (location) => {
    return [
      { id: '1', price: 130, occupancyRate: 0.8, rating: 4.3 },
      { id: '2', price: 110, occupancyRate: 0.7, rating: 4.6 },
      { id: '3', price: 140, occupancyRate: 0.75, rating: 4.4 },
    ];
  };

  const analyzeCompetitivePosition = (propertyData, competitors) => {
    const avgPrice = competitors.reduce((sum, c) => sum + c.price, 0) / competitors.length;
    const avgOccupancy = competitors.reduce((sum, c) => sum + c.occupancyRate, 0) / competitors.length;
    const avgRating = competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length;
    
    const score = (
      (propertyData.price <= avgPrice ? 1 : 0) +
      (propertyData.occupancyRate >= avgOccupancy ? 1 : 0) +
      (propertyData.rating >= avgRating ? 1 : 0)
    ) / 3;
    
    if (score > 0.7) return 'leader';
    if (score > 0.5) return 'above_average';
    if (score > 0.3) return 'average';
    return 'below_average';
  };

  const getMaintenanceHistory = async (propertyId) => {
    return {
      lastDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      frequency: 3,
      tasks: ['AC repair', 'Plumbing check', 'Paint touch-up'],
    };
  };

  const predictMaintenanceNeeds = (propertyData, history) => {
    return [
      { type: 'AC service', priority: 'medium', estimatedDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
      { type: 'Deep cleaning', priority: 'low', estimatedDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
    ];
  };

  const calculateMaintenanceCost = (upcoming) => {
    return upcoming.reduce((sum, task) => {
      return sum + (task.priority === 'high' ? 500 : task.priority === 'medium' ? 200 : 100);
    }, 0);
  };

  const getGuestReviews = async (propertyId) => {
    return [
      { rating: 5, comment: 'Amazing place!', date: new Date() },
      { rating: 4, comment: 'Good location', date: new Date() },
      { rating: 3, comment: 'Could be better', date: new Date() },
    ];
  };

  const calculateSatisfactionScore = (reviews) => {
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  };

  const extractCommonIssues = (reviews) => {
    const issues = {};
    reviews.forEach(review => {
      const words = review.comment.toLowerCase().split(' ');
      if (words.includes('clean')) issues.clean = (issues.clean || 0) + 1;
      if (words.includes('noise')) issues.noise = (issues.noise || 0) + 1;
      if (words.includes('wifi')) issues.wifi = (issues.wifi || 0) + 1;
    });
    return issues;
  };

  const identifyImprovementAreas = (reviews) => {
    const issues = extractCommonIssues(reviews);
    return Object.keys(issues).filter(issue => issues[issue] > 2);
  };

  const getMarketTrends = async (location) => {
    return {
      current: 'stable',
      trends: ['remote_work', 'eco_friendly', 'pet_friendly'],
    };
  };

  const getSeasonalTrends = async (location) => {
    return {
      peakSeason: 'summer',
      impact: 0.3,
    };
  };

  const getDemandForecast = async (location) => {
    return {
      trend: 'increasing',
      confidence: 0.7,
    };
  };

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Auto-optimization
  const autoOptimizeProperty = useCallback(async (propertyId) => {
    if (!state.settings.autoOptimization) return;
    
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });
      
      // Analyze current state
      const analysis = await analyzePropertyPerformance(propertyId);
      
      // Apply optimizations
      const optimizations = [];
      
      // Price optimization
      if (analysis.insights[INSIGHT_TYPES.PRICING].optimalPrice !== state.propertyData.price) {
        optimizations.push({
          type: 'price',
          oldValue: state.propertyData.price,
          newValue: analysis.insights[INSIGHTS.PRICING].optimalPrice,
          reason: 'AI pricing optimization',
        });
      }
      
      // Apply optimizations (in real app, this would update the database)
      console.log('Auto-optimizations applied:', optimizations);
      
    } catch (error) {
      console.error('Error in auto-optimization:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.settings.autoOptimization, state.propertyData]);

  // Initialize
  useEffect(() => {
    // Initialize AI property management
    console.log('AI Property Management System initialized');
  }, []);

  const value = {
    ...state,
    analyzePropertyPerformance,
    generateAIInsights,
    generateRecommendations,
    calculatePerformanceScore,
    updateSettings,
    autoOptimizeProperty,
  };

  return (
    <AIPropertyContext.Provider value={value}>
      {children}
    </AIPropertyContext.Provider>
  );
};

// =============================================================================
// USE AI PROPERTY HOOK
// =============================================================================
export const useAIProperty = () => {
  const context = useContext(AIPropertyContext);
  if (!context) {
    throw new Error('useAIProperty must be used within an AIPropertyProvider');
  }
  return context;
};

// =============================================================================
// AI PROPERTY DASHBOARD COMPONENT
// =============================================================================
export const AIPropertyDashboard = ({ propertyId, style }) => {
  const { 
    insights, 
    recommendations, 
    analytics, 
    performanceScore, 
    isProcessing,
    analyzePropertyPerformance 
  } = useAIProperty();

  useEffect(() => {
    if (propertyId) {
      analyzePropertyPerformance(propertyId);
    }
  }, [propertyId, analyzePropertyPerformance]);

  return (
    <ScrollView style={[styles.dashboardContainer, style]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Property Management</Text>
        <Text style={styles.headerSubtitle}>
          Performance Score: {Math.round(performanceScore * 100)}%
        </Text>
      </View>
      
      <View style={styles.scoreContainer}>
        <View style={styles.scoreCircle}>
          <Text style={styles.scoreText}>{Math.round(performanceScore * 100)}%</Text>
        </View>
        <Text style={styles.scoreLabel}>Overall Performance</Text>
      </View>
      
      <View style={styles.insightsGrid}>
        {Object.entries(insights).map(([type, data]) => (
          <View key={type} style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Text style={styles.insightTitle}>{getInsightTitle(type)}</Text>
              <Text style={styles.insightConfidence}>
                {Math.round(data.confidence * 100)}% confidence
              </Text>
            </View>
            <Text style={styles.insightValue}>
              {formatInsightValue(type, data)}
            </Text>
            {data.recommendations && data.recommendations.length > 0 && (
              <View style={styles.recommendations}>
                {data.recommendations.slice(0, 2).map((rec, index) => (
                  <Text key={index} style={styles.recommendation}>
                    • {rec}
                  </Text>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>
      
      {recommendations.length > 0 && (
        <View style={styles.recommendationsSection}>
          <Text style={styles.sectionTitle}>AI Recommendations</Text>
          {recommendations.map((rec, index) => (
            <View key={index} style={styles.recommendationCard}>
              <View style={styles.recommendationHeader}>
                <Text style={styles.recommendationTitle}>{rec.title}</Text>
                <View style={[styles.priorityBadge, styles[rec.priority]]}>
                  <Text style={styles.priorityText}>{rec.priority}</Text>
                </View>
              </View>
              <Text style={styles.recommendationDescription}>
                {rec.description}
              </Text>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      
      {isProcessing && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.info} />
          <Text style={styles.loadingText}>AI Analysis in Progress...</Text>
        </View>
      )}
    </ScrollView>
  );
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================
const getInsightTitle = (type) => {
  const titles = {
    pricing: 'Pricing Analysis',
    occupancy: 'Occupancy Insights',
    revenue: 'Revenue Analysis',
    competition: 'Competitive Analysis',
    maintenance: 'Maintenance Insights',
    guest_satisfaction: 'Guest Satisfaction',
    market_trends: 'Market Trends',
  };
  return titles[type] || 'Unknown';
};

const formatInsightValue = (type, data) => {
  switch (type) {
    case INSIGHT_TYPES.PRICING:
      return `Current: $${data.currentPrice}/night | Optimal: $${data.optimalPrice}/night`;
    case INSIGHT_TYPES.OCCUPANCY:
      return `Current: ${Math.round(data.currentOccupancy * 100)}% | Predicted: ${Math.round(data.predictedOccupancy * 100)}%`;
    case INSIGHT_TYPES.REVENUE:
      return `Current: $${data.currentRevenue}/mo | Potential: $${data.potentialRevenue}/mo`;
    case INSIGHT_TYPES.COMPETITION:
      return `${data.competitorCount} competitors | Avg: $${data.averagePrice}/night`;
    case INSIGHT_TYPES.MAINTENANCE:
      return `Next: ${data.upcomingNeeds.length} tasks`;
    case INSIGHT_TYPES.GUEST_SATISFACTION:
      return `Rating: ${data.currentRating} | Score: ${Math.round(data.satisfactionScore * 100)}%`;
    case INSIGHT_TYPES.MARKET_TRENDS:
      return `Trend: ${data.trends.join(', ')}`;
    default:
      return 'No data available';
  }
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  dashboardContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.gray700,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: Colors.gray50,
    margin: 16,
    borderRadius: 12,
  },
  scoreCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.white,
  },
  scoreLabel: {
    fontSize: 14,
    color: Colors.gray900,
    fontWeight: '500',
  },
  insightsGrid: {
    padding: 16,
    gap: 12,
  },
  insightCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  insightConfidence: {
    fontSize: 12,
    color: Colors.gray700,
    backgroundColor: Colors.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  insightValue: {
    fontSize: 14,
    color: Colors.gray900,
    lineHeight: 20,
    marginBottom: 8,
  },
  recommendations: {
    marginTop: 8,
  },
  recommendation: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 2,
  },
  recommendationsSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 16,
  },
  recommendationCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.white,
  },
  urgent: {
    backgroundColor: Colors.error,
  },
  high: {
    backgroundColor: Colors.warning,
  },
  medium: {
    backgroundColor: Colors.info,
  },
  low: {
    backgroundColor: Colors.success,
  },
  recommendationDescription: {
    fontSize: 14,
    color: Colors.gray700,
    marginBottom: 12,
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginLeft: 12,
    fontSize: 16,
    color: Colors.gray700,
  },
});

export default AIPropertyProvider;
