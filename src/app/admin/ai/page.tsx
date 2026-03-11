"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { 
  Brain,
  Zap,
  Shield,
  Activity,
  BarChart3,
  PieChart,
  Lightbulb as LightbulbIcon,
  CreditCard,
  Users,
  TrendingUp as TrendUpIcon,
  Award,
  Target,
  Settings as SettingsIcon,
  RefreshCw,
  Play,
  Pause,
  SkipForward,
  FastForward,
  Clock,
  Hash,
  Globe,
  Smartphone,
  Monitor,
  Database,
  Server,
  Cpu,
  HardDrive,
  Wifi,
  FileText,
  Receipt,
  Percent,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  XCircle,
  AlertCircle,
  CheckCircle,
  Eye,
  Filter,
  Search,
  Bell,
  MessageSquare,
  Star,
  UserPlus,
  UserMinus,
  Link,
  Share2,
  Download,
  Upload,
  Copy,
  Mail,
  Bot,
  Network,
  Sparkles,
  TrendingDown,
  DollarSign,
  Calendar,
  Crown,
  MapPin,
  Hotel,
  Home,
  ShieldCheck,
  EyeOff,
  X,
  AlertTriangle,
  Info,
  ChevronDown,
  Lock,
  Unlock,
  PlayCircle,
  PauseCircle,
  SkipForward as SkipForwardIcon,
  FastForward as FastForwardIcon
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { designTokens } from '@/tokens/design-tokens';

interface AIFeature {
  id: string;
  name: string;
  description: string;
  type: 'pricing' | 'fraud_detection' | 'recommendations' | 'analytics' | 'automation';
  status: 'active' | 'inactive' | 'training' | 'error';
  performance: {
    accuracy: number;
    processingTime: number;
    uptime: number;
    lastUpdated: Date;
  };
  configuration: {
    model: string;
    version: string;
    parameters: Record<string, any>;
  };
  impact: {
    revenueIncrease: number;
    fraudReduction: number;
    efficiencyGain: number;
    userSatisfaction: number;
  };
}

interface FraudAlert {
  id: string;
  type: 'suspicious_booking' | 'fake_review' | 'account_takeover' | 'payment_fraud' | 'identity_theft';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: Date;
  confidence: number;
  status: 'pending' | 'investigating' | 'resolved' | 'false_positive';
  actions: string[];
  metadata: {
    ipAddress: string;
    device: string;
    location: string;
    riskScore: number;
  };
}

interface PricingInsight {
  id: string;
  propertyId: string;
  propertyName: string;
  type: 'price_optimization' | 'demand_forecast' | 'competitor_analysis' | 'seasonal_adjustment';
  currentPrice: number;
  suggestedPrice: number;
  potentialRevenue: number;
  confidence: number;
  reasoning: string;
  timeframe: string;
  factors: string[];
  status: 'pending' | 'applied' | 'rejected';
}

const mockAIFeatures: AIFeature[] = [
  {
    id: 'smart_pricing',
    name: 'Smart Pricing Engine',
    description: 'AI-powered dynamic pricing based on demand, competition, and market trends',
    type: 'pricing',
    status: 'active',
    performance: {
      accuracy: 94.2,
      processingTime: 120,
      uptime: 99.8,
      lastUpdated: new Date()
    },
    configuration: {
      model: 'GPT-4-Pricing-v2',
      version: '2.1.0',
      parameters: {
        demandWeight: 0.4,
        competitionWeight: 0.3,
        seasonalityWeight: 0.2,
        eventsWeight: 0.1
      }
    },
    impact: {
      revenueIncrease: 23.5,
      fraudReduction: 0,
      efficiencyGain: 67.8,
      userSatisfaction: 18.2
    }
  },
  {
    id: 'fraud_detection',
    name: 'Fraud Detection System',
    description: 'Machine learning models for detecting fraudulent activities and suspicious behavior',
    type: 'fraud_detection',
    status: 'active',
    performance: {
      accuracy: 96.8,
      processingTime: 85,
      uptime: 99.9,
      lastUpdated: new Date()
    },
    configuration: {
      model: 'RandomForest-Fraud-v3',
      version: '3.2.1',
      parameters: {
        riskThreshold: 0.75,
        falsePositiveRate: 0.02,
        reviewRequired: true
      }
    },
    impact: {
      revenueIncrease: 0,
      fraudReduction: 89.3,
      efficiencyGain: 45.6,
      userSatisfaction: 12.8
    }
  },
  {
    id: 'recommendation_engine',
    name: 'Personalized Recommendations',
    description: 'AI-driven property and experience recommendations based on user behavior',
    type: 'recommendations',
    status: 'active',
    performance: {
      accuracy: 91.5,
      processingTime: 200,
      uptime: 99.5,
      lastUpdated: new Date()
    },
    configuration: {
      model: 'Collaborative-Filtering-v1',
      version: '1.8.0',
      parameters: {
        similarityThreshold: 0.7,
        diversityFactor: 0.3,
        popularityWeight: 0.4
      }
    },
    impact: {
      revenueIncrease: 15.7,
      fraudReduction: 0,
      efficiencyGain: 34.2,
      userSatisfaction: 25.3
    }
  }
];

const mockFraudAlerts: FraudAlert[] = [
  {
    id: '1',
    type: 'suspicious_booking',
    severity: 'high',
    title: 'Suspicious Booking Pattern Detected',
    description: 'User made multiple bookings from different IP addresses within short timeframe',
    userId: 'user123',
    userName: 'John Doe',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    confidence: 0.87,
    status: 'investigating',
    actions: ['Review user account', 'Verify payment method', 'Contact user'],
    metadata: {
      ipAddress: '192.168.1.100',
      device: 'Chrome on Windows',
      location: 'New York, USA',
      riskScore: 87
    }
  },
  {
    id: '2',
    type: 'fake_review',
    severity: 'medium',
    title: 'Potential Fake Review Detected',
    description: 'Review pattern suggests automated or incentivized review generation',
    userId: 'user456',
    userName: 'Jane Smith',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    confidence: 0.72,
    status: 'pending',
    actions: ['Review content', 'Check user history', 'Verify booking'],
    metadata: {
      ipAddress: '192.168.1.101',
      device: 'Safari on iPhone',
      location: 'Los Angeles, USA',
      riskScore: 72
    }
  }
];

const mockPricingInsights: PricingInsight[] = [
  {
    id: '1',
    propertyId: 'prop1',
    propertyName: 'Luxury Beachfront Villa',
    type: 'price_optimization',
    currentPrice: 450,
    suggestedPrice: 520,
    potentialRevenue: 15750,
    confidence: 0.89,
    reasoning: 'High demand expected due to upcoming holiday weekend and limited availability in the area',
    timeframe: 'Next 14 days',
    factors: ['Seasonal demand', 'Local events', 'Competitor pricing', 'Historical occupancy'],
    status: 'pending'
  },
  {
    id: '2',
    propertyId: 'prop2',
    propertyName: 'Cozy Downtown Loft',
    type: 'demand_forecast',
    currentPrice: 120,
    suggestedPrice: 135,
    potentialRevenue: 8100,
    confidence: 0.76,
    reasoning: 'Increasing business travel demand in downtown area for next month',
    timeframe: 'Next 30 days',
    factors: ['Business travel trends', 'Conference bookings', 'Seasonal patterns'],
    status: 'pending'
  }
];

export default function AIAdminPage() {
  const [features, setFeatures] = useState<AIFeature[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [pricingInsights, setPricingInsights] = useState<PricingInsight[]>([]);
  const [selectedFeature, setSelectedFeature] = useState<AIFeature | null>(null);
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<PricingInsight | null>(null);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'features' | 'fraud' | 'pricing'>('features');
  const [loading, setLoading] = useState(true);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [featuresRes, alertsRes, insightsRes] = await Promise.allSettled([
        axios.get(`${apiBaseUrl}/admin/ai/features`),
        axios.get(`${apiBaseUrl}/admin/ai/fraud-alerts`),
        axios.get(`${apiBaseUrl}/admin/ai/pricing-insights`)
      ]);

      if (featuresRes.status === 'fulfilled') {
        setFeatures(featuresRes.value.data || []);
      }
      if (alertsRes.status === 'fulfilled') {
        setFraudAlerts(alertsRes.value.data.alerts || []);
      }
      if (insightsRes.status === 'fulfilled') {
        setPricingInsights(insightsRes.value.data.insights || []);
      }
    } catch (error) {
      console.error('Failed to load AI data:', error);
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleFeature = async (featureId: string) => {
    try {
      const currentFeature = features.find(f => f.id === featureId);
      if (!currentFeature) return;

      const newStatus = currentFeature.status === 'active' ? 'inactive' : 'active';
      await axios.put(`${apiBaseUrl}/admin/ai/features/${featureId}/status`, { status: newStatus });
      
      setFeatures(prev => prev.map(feature => 
        feature.id === featureId 
          ? { ...feature, status: newStatus }
          : feature
      ));
    } catch (error) {
      console.error('Failed to toggle feature:', error);
    }
  };

  const resolveAlert = async (alertId: string, resolution: 'resolved' | 'false_positive') => {
    try {
      await axios.put(`${apiBaseUrl}/admin/ai/fraud-alerts/${alertId}/status`, { status: resolution });
      setFraudAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, status: resolution } : alert
      ));
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const applyPricingInsight = async (insightId: string) => {
    try {
      await axios.put(`${apiBaseUrl}/admin/ai/pricing-insights/${insightId}/apply`);
      setPricingInsights(prev => prev.map(insight => 
        insight.id === insightId ? { ...insight, status: 'applied' } : insight
      ));
    } catch (error) {
      console.error('Failed to apply insight:', error);
    }
  };

  const rejectPricingInsight = async (insightId: string) => {
    try {
      await axios.put(`${apiBaseUrl}/admin/ai/pricing-insights/${insightId}/reject`);
      setPricingInsights(prev => prev.map(insight => 
        insight.id === insightId ? { ...insight, status: 'rejected' } : insight
      ));
    } catch (error) {
      console.error('Failed to reject insight:', error);
    }
  };

  const featureIcons = {
    pricing: <DollarSign className="w-5 h-5" />,
    fraud_detection: <Shield className="w-5 h-5" />,
    recommendations: <Target className="w-5 h-5" />,
    analytics: <BarChart3 className="w-5 h-5" />,
    automation: <Zap className="w-5 h-5" />
  };

  const alertTypeIcons = {
    suspicious_booking: <Calendar className="w-4 h-4" />,
    fake_review: <Star className="w-4 h-4" />,
    account_takeover: <Users className="w-4 h-4" />,
    payment_fraud: <CreditCard className="w-4 h-4" />,
    identity_theft: <Lock className="w-4 h-4" />
  };

  const severityColors = {
    low: 'success',
    medium: 'warning',
    high: 'error',
    critical: 'error'
  } as const;

  const statusColors = {
    active: 'success',
    inactive: 'secondary',
    training: 'warning',
    error: 'error'
  } as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Brain className="w-12 h-12 text-bnb-accent animate-pulse mx-auto" />
          <p className="text-bnb-silver">Loading AI features...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-bnb-accent/20 rounded-lg">
                <Brain className="w-6 h-6 text-bnb-accent" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-bnb-cream">AI & Automation</h1>
                <p className="text-bnb-silver">Smart features and fraud detection</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <SettingsIcon className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex bg-bnb-glass rounded-lg p-1">
            {[
              { id: 'features', label: 'AI Features', icon: <Sparkles className="w-4 h-4" /> },
              { id: 'fraud', label: 'Fraud Detection', icon: <Shield className="w-4 h-4" /> },
              { id: 'pricing', label: 'Smart Pricing', icon: <DollarSign className="w-4 h-4" /> }
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab(tab.id as any)}
                className="flex items-center gap-2"
              >
                {tab.icon}
                {tab.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* AI Features Tab */}
        {activeTab === 'features' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Card variant="glass" className="p-6 hover:shadow-xl transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-bnb-accent/20 rounded-lg">
                          {featureIcons[feature.type]}
                        </div>
                        <div>
                          <h3 className="font-semibold text-bnb-cream">{feature.name}</h3>
                          <Badge variant={statusColors[feature.status]} size="sm" className="mt-1">
                            {feature.status}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleFeature(feature.id)}
                      >
                        {feature.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                    </div>
                    
                    <p className="text-sm text-bnb-silver mb-4">{feature.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-bnb-silver mb-1">Accuracy</p>
                        <p className="text-lg font-semibold text-bnb-cream">{feature.performance.accuracy}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-bnb-silver mb-1">Processing Time</p>
                        <p className="text-lg font-semibold text-bnb-cream">{feature.performance.processingTime}ms</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-bnb-silver">Revenue Impact</span>
                        <span className="text-green-400">+{feature.impact.revenueIncrease}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-bnb-silver">Efficiency Gain</span>
                        <span className="text-blue-400">+{feature.impact.efficiencyGain}%</span>
                      </div>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-4"
                      onClick={() => {
                        setSelectedFeature(feature);
                        setShowFeatureModal(true);
                      }}
                    >
                      <SettingsIcon className="w-4 h-4 mr-2" />
                      Configure
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Fraud Detection Tab */}
        {activeTab === 'fraud' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card variant="glass" className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-bnb-cream">Recent Fraud Alerts</h2>
                    <Badge variant="error" size="sm">
                      {fraudAlerts.filter(alert => alert.status === 'pending').length} Pending
                    </Badge>
                  </div>
                  
                  <div className="space-y-4">
                    {fraudAlerts.map((alert, index) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + index * 0.05 }}
                        className={`
                          p-4 rounded-lg border cursor-pointer transition-all
                          ${alert.status === 'pending' ? 'bg-yellow-500/10 border-yellow-500/20' : ''}
                          ${alert.status === 'investigating' ? 'bg-orange-500/10 border-orange-500/20' : ''}
                          ${alert.status === 'resolved' ? 'bg-green-500/10 border-green-500/20 opacity-60' : ''}
                          ${alert.status === 'false_positive' ? 'bg-blue-500/10 border-blue-500/20 opacity-60' : ''}
                          hover:bg-bnb-glass/50
                        `}
                        onClick={() => {
                          setSelectedAlert(alert);
                          setShowAlertModal(true);
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-bnb-glass rounded">
                              {alertTypeIcons[alert.type]}
                            </div>
                            <div>
                              <h3 className="font-medium text-bnb-cream">{alert.title}</h3>
                              <Badge variant={severityColors[alert.severity]} size="xs" className="mt-1">
                                {alert.severity.toUpperCase()}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-xs text-bnb-silver">
                            {alert.timestamp.toLocaleString()}
                          </div>
                        </div>
                        
                        <p className="text-sm text-bnb-silver mb-3">{alert.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-bnb-silver">User:</span>
                            <span className="text-sm text-bnb-cream">{alert.userName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-bnb-silver">Confidence:</span>
                            <span className="text-sm text-bnb-cream">{(alert.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </div>
              
              <div className="space-y-6">
                <Card variant="glass" className="p-6">
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Detection Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Total Alerts</span>
                      <span className="text-sm text-bnb-cream">{fraudAlerts.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Pending Review</span>
                      <span className="text-sm text-yellow-400">
                        {fraudAlerts.filter(alert => alert.status === 'pending').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Resolved</span>
                      <span className="text-sm text-green-400">
                        {fraudAlerts.filter(alert => alert.status === 'resolved').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">False Positives</span>
                      <span className="text-sm text-blue-400">
                        {fraudAlerts.filter(alert => alert.status === 'false_positive').length}
                      </span>
                    </div>
                  </div>
                </Card>
                
                <Card variant="glass" className="p-6">
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Model Performance</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Accuracy</span>
                      <span className="text-sm text-bnb-cream">96.8%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Processing Time</span>
                      <span className="text-sm text-bnb-cream">85ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">False Positive Rate</span>
                      <span className="text-sm text-bnb-cream">2.1%</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        )}

        {/* Smart Pricing Tab */}
        {activeTab === 'pricing' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card variant="glass" className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-bnb-cream">Pricing Insights</h2>
                    <Badge variant="primary" size="sm">
                      {pricingInsights.filter(insight => insight.status === 'pending').length} Pending
                    </Badge>
                  </div>
                  
                  <div className="space-y-4">
                    {pricingInsights.map((insight, index) => (
                      <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + index * 0.05 }}
                        className={`
                          p-4 rounded-lg border cursor-pointer transition-all
                          ${insight.status === 'pending' ? 'bg-blue-500/10 border-blue-500/20' : ''}
                          ${insight.status === 'applied' ? 'bg-green-500/10 border-green-500/20' : ''}
                          ${insight.status === 'rejected' ? 'bg-red-500/10 border-red-500/20' : ''}
                          hover:bg-bnb-glass/50
                        `}
                        onClick={() => {
                          setSelectedInsight(insight);
                          setShowInsightModal(true);
                        }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-medium text-bnb-cream">{insight.propertyName}</h3>
                            <Badge variant="secondary" size="xs" className="mt-1">
                              {insight.type.replace('_', ' ')}
                            </Badge>
                          </div>
                          <Badge variant={insight.status === 'pending' ? 'primary' : insight.status === 'applied' ? 'success' : 'error'} size="sm">
                            {insight.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-xs text-bnb-silver mb-1">Current Price</p>
                            <p className="text-lg font-semibold text-bnb-cream">${insight.currentPrice}</p>
                          </div>
                          <div>
                            <p className="text-xs text-bnb-silver mb-1">Suggested Price</p>
                            <p className="text-lg font-semibold text-green-400">${insight.suggestedPrice}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-bnb-silver">Potential Revenue:</span>
                            <span className="text-sm text-green-400">+${insight.potentialRevenue}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-bnb-silver">Confidence:</span>
                            <span className="text-sm text-bnb-cream">{(insight.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-bnb-silver mb-3">{insight.reasoning}</p>
                        
                        <div className="flex gap-2">
                          {insight.status === 'pending' && (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => applyPricingInsight(insight.id)}
                              >
                                Apply
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => rejectPricingInsight(insight.id)}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </div>
              
              <div className="space-y-6">
                <Card variant="glass" className="p-6">
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Pricing Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Total Insights</span>
                      <span className="text-sm text-bnb-cream">{pricingInsights.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Applied</span>
                      <span className="text-sm text-green-400">
                        {pricingInsights.filter(insight => insight.status === 'applied').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Rejected</span>
                      <span className="text-sm text-red-400">
                        {pricingInsights.filter(insight => insight.status === 'rejected').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Avg. Confidence</span>
                      <span className="text-sm text-bnb-cream">
                        {(pricingInsights.reduce((sum, insight) => sum + insight.confidence, 0) / pricingInsights.length * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </Card>
                
                <Card variant="glass" className="p-6">
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Revenue Impact</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Potential Increase</span>
                      <span className="text-sm text-green-400">
                        +${pricingInsights.reduce((sum, insight) => sum + insight.potentialRevenue, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-bnb-silver">Applied Revenue</span>
                      <span className="text-sm text-bnb-cream">
                        ${pricingInsights.filter(insight => insight.status === 'applied').reduce((sum, insight) => sum + insight.potentialRevenue, 0)}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
