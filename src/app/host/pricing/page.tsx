"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Settings,
  Zap,
  Calendar,
  Users,
  Home,
  Target,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Info,
  Sliders,
  RefreshCw,
  Save,
  Eye,
  Edit
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { designTokens } from '@/tokens/design-tokens';

interface PricingRule {
  id: string;
  name: string;
  type: 'seasonal' | 'weekend' | 'last_minute' | 'monthly' | 'custom';
  enabled: boolean;
  conditions: {
    dates?: string;
    daysOfWeek?: number[];
    daysBefore?: number;
    minStay?: number;
  };
  adjustments: {
    percentage?: number;
    fixed?: number;
  };
  impact: {
    estimatedRevenue: number;
    occupancyChange: number;
  };
}

interface SmartPricingSettings {
  enabled: boolean;
  basePrice: number;
  minPrice: number;
  maxPrice: number;
  autoAdjust: boolean;
  factors: {
    demand: boolean;
    seasonality: boolean;
    events: boolean;
    competition: boolean;
  };
}

const mockPricingRules: PricingRule[] = [
  {
    id: '1',
    name: 'Weekend Premium',
    type: 'weekend',
    enabled: true,
    conditions: {
      daysOfWeek: [5, 6] // Friday, Saturday
    },
    adjustments: {
      percentage: 25
    },
    impact: {
      estimatedRevenue: 1200,
      occupancyChange: -5
    }
  },
  {
    id: '2',
    name: 'Last Minute Discount',
    type: 'last_minute',
    enabled: true,
    conditions: {
      daysBefore: 3
    },
    adjustments: {
      percentage: -15
    },
    impact: {
      estimatedRevenue: 800,
      occupancyChange: 12
    }
  },
  {
    id: '3',
    name: 'Summer Season',
    type: 'seasonal',
    enabled: false,
    conditions: {
      dates: '2024-06-01 to 2024-08-31'
    },
    adjustments: {
      percentage: 40
    },
    impact: {
      estimatedRevenue: 2500,
      occupancyChange: -8
    }
  }
];

export default function HostPricingPage() {
  const [smartPricing, setSmartPricing] = useState<SmartPricingSettings>({
    enabled: true,
    basePrice: 150,
    minPrice: 75,
    maxPrice: 300,
    autoAdjust: true,
    factors: {
      demand: true,
      seasonality: true,
      events: true,
      competition: false
    }
  });

  const [pricingRules, setPricingRules] = useState<PricingRule[]>(mockPricingRules);
  const [editingRule, setEditingRule] = useState<string | null>(null);

  const toggleSmartPricing = () => {
    setSmartPricing(prev => ({ ...prev, enabled: !prev.enabled }));
  };

  const toggleRule = (ruleId: string) => {
    setPricingRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const updateSmartPricing = (field: keyof SmartPricingSettings, value: any) => {
    setSmartPricing(prev => ({ ...prev, [field]: value }));
  };

  const totalEstimatedRevenue = pricingRules
    .filter(rule => rule.enabled)
    .reduce((sum, rule) => sum + rule.impact.estimatedRevenue, 0);

  const averageOccupancyChange = pricingRules
    .filter(rule => rule.enabled)
    .reduce((sum, rule) => sum + rule.impact.occupancyChange, 0) / 
    Math.max(pricingRules.filter(rule => rule.enabled).length, 1);

  const ruleTypeColors = {
    seasonal: 'info',
    weekend: 'warning',
    last_minute: 'success',
    monthly: 'primary',
    custom: 'secondary'
  } as const;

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
            <div>
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">Pricing Strategy</h1>
              <p className="text-bnb-silver">Optimize your rates with smart pricing and rules</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
              <Button variant="primary" size="sm">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Smart Pricing Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card variant="glass" className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-bnb-accent/20 rounded-lg">
                  <Zap className="w-6 h-6 text-bnb-accent" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-bnb-cream">Smart Pricing</h2>
                  <p className="text-sm text-bnb-silver">AI-powered dynamic pricing</p>
                </div>
              </div>
              <Button
                variant={smartPricing.enabled ? 'primary' : 'outline'}
                onClick={toggleSmartPricing}
                className="flex items-center gap-2"
              >
                {smartPricing.enabled ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Enabled
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    Disabled
                  </>
                )}
              </Button>
            </div>

            {smartPricing.enabled && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-bnb-cream mb-4">Base Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-bnb-silver mb-2">Base Price (per night)</label>
                      <Input
                        type="number"
                        value={smartPricing.basePrice}
                        onChange={(e) => updateSmartPricing('basePrice', parseInt(e.target.value))}
                        leftIcon={DollarSign}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-bnb-silver mb-2">Minimum Price</label>
                        <Input
                          type="number"
                          value={smartPricing.minPrice}
                          onChange={(e) => updateSmartPricing('minPrice', parseInt(e.target.value))}
                          leftIcon={DollarSign}
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-bnb-silver mb-2">Maximum Price</label>
                        <Input
                          type="number"
                          value={smartPricing.maxPrice}
                          onChange={(e) => updateSmartPricing('maxPrice', parseInt(e.target.value))}
                          leftIcon={DollarSign}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-bnb-cream mb-4">Pricing Factors</h3>
                  <div className="space-y-3">
                    {Object.entries(smartPricing.factors).map(([factor, enabled]) => (
                      <div key={factor} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={(e) => updateSmartPricing('factors', {
                              ...smartPricing.factors,
                              [factor]: e.target.checked
                            })}
                            className="w-4 h-4 text-bnb-accent bg-bnb-glass border-bnb-silver/20 rounded focus:ring-bnb-accent"
                          />
                          <span className="text-sm text-bnb-cream capitalize">
                            {factor.replace('_', ' ')}
                          </span>
                        </div>
                        <Info className="w-4 h-4 text-bnb-silver" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Pricing Rules */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-bnb-cream">Pricing Rules</h2>
            <Button variant="primary" size="sm">
              <Sliders className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pricingRules.map((rule, index) => (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Card variant="glass" className={`p-6 ${!rule.enabled ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-bnb-cream">{rule.name}</h3>
                        <Badge variant={ruleTypeColors[rule.type]} size="sm">
                          {rule.type.replace('_', ' ')}
                        </Badge>
                      </div>
                      {editingRule === rule.id ? (
                        <Input
                          value={rule.name}
                          onChange={(e) => {
                            setPricingRules(prev => prev.map(r => 
                              r.id === rule.id ? { ...r, name: e.target.value } : r
                            ));
                          }}
                          className="mb-2"
                        />
                      ) : (
                        <p className="text-sm text-bnb-silver">
                          {rule.type === 'weekend' && 'Applies to Friday and Saturday nights'}
                          {rule.type === 'last_minute' && `Applies to bookings ${rule.conditions.daysBefore} days before check-in`}
                          {rule.type === 'seasonal' && `Applies to ${rule.conditions.dates}`}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingRule(editingRule === rule.id ? null : rule.id)}
                      >
                        {editingRule === rule.id ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRule(rule.id)}
                      >
                        {rule.enabled ? <Eye className="w-4 h-4" /> : <Eye className="w-4 h-4 text-bnb-silver" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-bnb-silver">Price Adjustment:</span>
                      <span className={`font-medium ${
                        rule.adjustments.percentage && rule.adjustments.percentage > 0 
                          ? 'text-green-400' 
                          : 'text-red-400'
                      }`}>
                        {rule.adjustments.percentage && rule.adjustments.percentage > 0 ? '+' : ''}
                        {rule.adjustments.percentage}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-bnb-glass rounded p-3">
                        <p className="text-xs text-bnb-silver mb-1">Est. Revenue Impact</p>
                        <p className="text-lg font-semibold text-bnb-cream">
                          ${rule.impact.estimatedRevenue}
                        </p>
                      </div>
                      <div className="bg-bnb-glass rounded p-3">
                        <p className="text-xs text-bnb-silver mb-1">Occupancy Change</p>
                        <p className={`text-lg font-semibold ${
                          rule.impact.occupancyChange > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {rule.impact.occupancyChange > 0 ? '+' : ''}{rule.impact.occupancyChange}%
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Performance Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card variant="glass" className="p-6">
            <h2 className="text-xl font-semibold text-bnb-cream mb-6">Performance Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-bnb-glass rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-bnb-accent/20 rounded">
                    <DollarSign className="w-5 h-5 text-bnb-accent" />
                  </div>
                  <span className="text-sm text-bnb-silver">Base Price</span>
                </div>
                <p className="text-2xl font-bold text-bnb-cream">${smartPricing.basePrice}</p>
              </div>

              <div className="bg-bnb-glass rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-500/20 rounded">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                  </div>
                  <span className="text-sm text-bnb-silver">Est. Monthly Revenue</span>
                </div>
                <p className="text-2xl font-bold text-bnb-cream">${totalEstimatedRevenue.toLocaleString()}</p>
              </div>

              <div className="bg-bnb-glass rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-500/20 rounded">
                    <Users className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-sm text-bnb-silver">Occupancy Impact</span>
                </div>
                <p className="text-2xl font-bold text-bnb-cream">
                  {averageOccupancyChange > 0 ? '+' : ''}{averageOccupancyChange.toFixed(1)}%
                </p>
              </div>

              <div className="bg-bnb-glass rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-500/20 rounded">
                    <Target className="w-5 h-5 text-purple-400" />
                  </div>
                  <span className="text-sm text-bnb-silver">Active Rules</span>
                </div>
                <p className="text-2xl font-bold text-bnb-cream">
                  {pricingRules.filter(rule => rule.enabled).length}
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-bnb-accent/10 border border-bnb-accent/20 rounded-lg">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-bnb-accent mt-0.5" />
                <div>
                  <p className="text-sm text-bnb-cream font-medium mb-1">Smart Pricing Tips</p>
                  <ul className="text-sm text-bnb-silver space-y-1">
                    <li>• Enable weekend premiums for higher demand periods</li>
                    <li>• Use last-minute discounts to fill unbooked dates</li>
                    <li>• Set seasonal pricing for holidays and events</li>
                    <li>• Monitor competitor rates to stay competitive</li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
