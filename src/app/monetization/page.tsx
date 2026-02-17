"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign,
  TrendingUp,
  Users,
  CreditCard,
  Target,
  Award,
  Settings,
  Gift,
  BarChart3,
  PieChart,
  Calendar,
  Zap,
  Crown,
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronDown,
  Star,
  Eye,
  Link,
  Share2,
  Download,
  Upload,
  RefreshCw,
  Copy,
  Mail,
  MessageSquare,
  Bell,
  TrendingDown,
  Activity,
  Shield,
  UserPlus,
  UserMinus,
  Filter,
  Search,
  X,
  Play,
  Pause,
  SkipForward,
  FastForward,
  Clock,
  Hash,
  Globe,
  Smartphone,
  Monitor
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
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useMonetization } from '@/hooks/useMonetization';
import { designTokens } from '@/tokens/design-tokens';

export default function MonetizationPage() {
  const {
    currentPlan,
    billingCycle,
    revenueMetrics,
    growthMetrics,
    referralStats,
    affiliateSettings,
    subscriptionPlans,
    upgradePlan,
    downgradePlan,
    cancelSubscription,
    setBillingCycle,
    updateAffiliateSettings,
    getFeatureComparison,
    getUpgradePrice
  } = useMonetization();

  const [activeTab, setActiveTab] = useState<'overview' | 'plans' | 'revenue' | 'referrals' | 'affiliate'>('overview');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercent = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const handleUpgrade = (planId: string) => {
    setSelectedUpgradePlan(planId);
    setShowUpgradeModal(true);
  };

  const confirmUpgrade = () => {
    if (selectedUpgradePlan) {
      upgradePlan(selectedUpgradePlan);
      setShowUpgradeModal(false);
      setSelectedUpgradePlan(null);
    }
  };

  const handleCancel = () => {
    setShowCancelModal(true);
  };

  const confirmCancel = () => {
    cancelSubscription();
    setShowCancelModal(false);
  };

  const copyReferralLink = (link: string) => {
    navigator.clipboard.writeText(link);
    // Show success message
    console.log('Referral link copied to clipboard');
  };

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-bnb-silver" />
            <span className="text-sm text-bnb-silver">Total Revenue</span>
          </div>
          <div className="text-2xl font-bold text-bnb-cream">
            {formatCurrency(revenueMetrics.totalRevenue)}
          </div>
          <div className="flex items-center gap-1 text-xs text-green-400">
            <TrendingUp className="w-3 h-3" />
            <span>{formatPercent(revenueMetrics.revenueGrowth.monthly)}</span>
          </div>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5 text-bnb-silver" />
            <span className="text-sm text-bnb-silver">Monthly Revenue</span>
          </div>
          <div className="text-2xl font-bold text-bnb-cream">
            {formatCurrency(revenueMetrics.monthlyRevenue)}
          </div>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-bnb-silver" />
            <span className="text-sm text-bnb-silver">Active Users</span>
          </div>
          <div className="text-2xl font-bold text-bnb-cream">
            {growthMetrics.find(m => m.metric === 'Active Users')?.value.toLocaleString() || '0'}
          </div>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Target className="w-5 h-5 text-bnb-silver" />
            <span className="text-sm text-bnb-silver">Conversion Rate</span>
          </div>
          <div className="text-2xl font-bold text-bnb-cream">
            {formatPercent(growthMetrics.find(m => m.metric === 'Conversion Rate')?.value || 0)}
          </div>
        </Card>
      </div>

      {/* Revenue Sources */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Revenue Sources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-3">Subscriptions</h4>
            <div className="text-2xl font-bold text-bnb-cream">
              {formatCurrency(revenueMetrics.revenueBySource.subscriptions)}
            </div>
            <div className="text-sm text-bnb-silver">
              {((revenueMetrics.revenueBySource.subscriptions / revenueMetrics.totalRevenue) * 100).toFixed(1)}% of total
            </div>
          </div>
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-3">Bookings</h4>
            <div className="text-2xl font-bold text-bnb-cream">
              {formatCurrency(revenueMetrics.revenueBySource.bookings)}
            </div>
            <div className="text-sm text-bnb-silver">
              {((revenueMetrics.revenueBySource.bookings / revenueMetrics.totalRevenue) * 100).toFixed(1)}% of total
            </div>
          </div>
        </div>
      </Card>

      {/* Growth Metrics */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Growth Metrics</h3>
        <div className="space-y-4">
          {growthMetrics.map((metric, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-bnb-glass/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-bnb-silver" />
                <div>
                  <p className="font-medium text-bnb-cream">{metric.metric}</p>
                  <p className="text-sm text-bnb-silver">{metric.period}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-bnb-cream">
                  {metric.value.toLocaleString()}
                </div>
                <div className="flex items-center gap-1">
                  {metric.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-400" />}
                  {metric.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-400" />}
                  <span className={`text-sm ${metric.trend === 'up' ? 'text-green-400' : metric.trend === 'down' ? 'text-red-400' : 'text-bnb-silver'}`}>
                    {metric.trend === 'up' ? '+' : metric.trend === 'down' ? '-' : ''}
                    {formatPercent(metric.changePercent)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const PlansTab = () => (
    <div className="space-y-6">
      {/* Current Plan */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-bnb-cream">Current Plan</h3>
          <div className="flex items-center gap-3">
            <Badge variant="primary" size="sm">
              {currentPlan.name}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('plans')}
            >
              Change Plan
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-2">Billing Cycle</h4>
            <div className="flex gap-2">
              <Button
                variant={billingCycle === 'monthly' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setBillingCycle('monthly')}
              >
                Monthly
              </Button>
              <Button
                variant={billingCycle === 'yearly' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setBillingCycle('yearly')}
              >
                Yearly (Save 20%)
              </Button>
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-2">Monthly Cost</h4>
            <div className="text-2xl font-bold text-bnb-cream">
              {formatCurrency(billingCycle === 'yearly' ? 
                (currentPlan.price * 12 * 0.8) / 12 : 
                currentPlan.price)}
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="text-red-400 hover:text-red-300"
          >
            Cancel Subscription
          </Button>
        </div>
      </Card>

      {/* Available Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {subscriptionPlans.map((plan) => (
          <Card 
            key={plan.id} 
            variant="glass" 
            className={`p-6 cursor-pointer transition-all hover:shadow-xl ${
              currentPlan.id === plan.id ? 'ring-2 ring-bnb-accent' : ''
            }`}
            onClick={() => handleUpgrade(plan.id)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h4 className="text-lg font-semibold text-bnb-cream">{plan.name}</h4>
                {plan.popular && (
                  <Badge variant="warning" size="sm">Popular</Badge>
                )}
                {plan.recommended && (
                  <Badge variant="success" size="sm">Recommended</Badge>
                )}
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-bnb-cream">
                  {billingCycle === 'yearly' ? 
                    formatCurrency(getYearlyPrice(plan) / 12) : 
                    formatCurrency(plan.price)}
                </div>
                {billingCycle === 'yearly' && (
                  <div className="text-sm text-bnb-silver">
                    {formatCurrency(getYearlyPrice(plan))}/year
                  </div>
                )}
              </div>
            </div>

            {plan.discount && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-green-400">
                    Save {plan.discount.percentage}% with code {plan.discount.code}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {Object.entries(plan.features).map(([key, value]) => {
                const featureName = key.replace(/([A-Z])/g, ' $1');
                const isIncluded = value !== 0;
                
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className={`text-sm ${isIncluded ? 'text-bnb-cream' : 'text-bnb-silver'}`}>
                      {isIncluded ? '✅' : '❌'}
                    </span>
                    <span className="text-sm text-bnb-cream">
                      {featureName.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-bnb-silver">
                      {typeof value === 'boolean' ? '' : 
                       value === -1 ? 'Unlimited' : value.toString()}
                      }
                    </span>
                  </div>
                );
              })}
            </div>
            )}

            <div className="mt-4 pt-4 border-t border-bnb-silver/20">
              <div className="flex justify-between items-center">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={currentPlan.id === plan.id}
                >
                  {currentPlan.id === plan.id ? 'Current Plan' : 'Upgrade'}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const RevenueTab = () => (
    <div className="space-y-6">
      {/* Revenue Chart */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Revenue Analytics</h3>
        <div className="h-64 bg-bnb-glass/50 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <BarChart3 className="w-12 h-12 text-bnb-silver mx-auto mb-4" />
            <p className="text-bnb-silver">Revenue over time chart</p>
            <p className="text-sm text-bnb-silver">
              Shows revenue trends and patterns
            </p>
          </div>
        </div>
      </Card>

      {/* Revenue Sources */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Revenue Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-3">By Plan</h4>
            <div className="space-y-2">
              {Object.entries(revenueMetrics.revenueByPlan).map(([plan, revenue]) => (
                <div key={plan} className="flex justify-between">
                  <span className="text-sm text-bnb-cream capitalize">{plan}</span>
                  <span className="text-sm font-medium text-bnb-cream">
                    {formatCurrency(revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-md font-medium text-bnb-cream mb-3">By Source</h4>
            <div className="space-y-2">
              {Object.entries(revenueMetrics.revenueBySource).map(([source, revenue]) => (
                <div key={source} className="flex justify-between">
                  <span className="text-sm text-bnb-cream capitalize">{source}</span>
                  <span className="text-sm font-medium text-bnb-cream">
                    {formatCurrency(revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  const ReferralsTab = () => (
    <div className="space-y-6">
      {/* Referral Stats */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Referral Program</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-bnb-cream">
              {referralStats.totalReferrals}
            </div>
            <div className="text-sm text-bnb-silver">Total Referrals</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-bnb-cream">
              {referralStats.activeReferrals}
            </div>
            <div className="text-sm text-bnb-silver">Active Referrals</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-bnb-cream">
              {formatCurrency(referralStats.totalEarnings)}
            </div>
            <div className="text-sm text-bnb-silver">Total Earnings</div>
          </div>
        </div>
      </Card>

      {/* Referral Link */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Your Referral Link</h3>
        <div className="flex items-center gap-3 p-4 bg-bnb-glass/50 rounded-lg">
          <input
            type="text"
            value={`https://mira.com/referral?ref=user123`}
            readOnly
            className="flex-1 bg-transparent text-bnb-cream focus:outline-none"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => copyReferralLink('https://mira.com/referral?ref=user123')}
          >
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Referral Tiers */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Referral Tiers</h3>
        <div className="space-y-4">
          {referralProgram.tiers.map((tier, index) => (
            <div key={index} className="p-4 bg-bnb-glass/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-bnb-silver" />
                  <div>
                    <p className="font-medium text-bnb-cream">{tier.tier}</p>
                    <p className="text-sm text-bnb-silver">
                      {tier.minReferrals}-{tier.maxReferrals === -1 ? '+' : tier.maxReferrals} referrals
                    </p>
                  </div>
                </div>
                <div className="text-sm text-bnb-silver">
                  {tier.bonus > 0 && `+${tier.bonus} bonus`}
                </div>
              </div>
              <div className="text-sm text-bnb-silver">
                {referralProgram.commissionRate}% commission per referral
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const AffiliateTab = () => (
    <div className="space-y-6">
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-bnb-cream mb-4">Affiliate Settings</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-bnb-silver" />
              <div>
                <p className="font-medium text-bnb-cream">Enable Affiliate Program</p>
                <p className="text-sm text-bnb-silver">Allow others to earn commissions</p>
              </div>
            </div>
            <Button
              variant={affiliateSettings.enabled ? 'primary' : 'outline'}
              size="sm"
              onClick={() => updateAffiliateSettings({ enabled: !affiliateSettings.enabled })}
            >
              {affiliateSettings.enabled ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
            <div>
              <p className="font-medium text-bnb-cream">Commission Rate</p>
              <p className="text-sm text-bnb-silver">Percentage of booking value</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={affiliateSettings.commissionRate}
                onChange={(e) => updateAffiliateSettings({ commissionRate: parseFloat(e.target.value) })}
                className="w-20 px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
              />
              <span className="text-sm text-bnb-cream">%</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-bnb-glass/50 rounded-lg">
            <div>
              <p className="font-medium text-bnb-cream">Cookie Duration</p>
              <p className="text-sm text-bnb-silver">Days tracking cookie lasts</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={affiliateSettings.cookieDuration}
                onChange={(e) => updateAffiliateSettings({ cookieDuration: parseInt(e.target.value) })}
                className="w-20 px-3 py-2 rounded-lg bg-bnb-glass border border-bnb-silver/20 text-bnb-cream focus:outline-none focus:ring-2 focus:ring-bnb-accent"
              />
              <span className="text-sm text-bnb-cream">days</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'plans', label: 'Plans', icon: <Crown className="w-4 h-4" /> },
    { id: 'revenue', label: 'Revenue', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'referrals', label: 'Referrals', icon: <Gift className="w-4 h-4" /> },
    { id: 'affiliate', label: 'Affiliate', icon: <Share2 className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-bnb-dark text-bnb-cream p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-bnb-accent/20 rounded-lg">
                <DollarSign className="w-6 h-6 text-bnb-accent" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-bnb-cream">Monetization & Growth</h1>
                <p className="text-bnb-silver">Manage subscriptions and revenue streams</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-bnb-glass rounded-lg px-3 py-2">
                <Calendar className="w-4 h-4 text-bnb-silver" />
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                  className="bg-transparent text-bnb-cream text-sm focus:outline-none"
                >
                  <option value="7d">7 Days</option>
                  <option value="30d">30 Days</option>
                  <option value="90d">90 Days</option>
                  <option value="1y">1 Year</option>
                </select>
              </div>
            </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex bg-bnb-glass rounded-lg p-1">
            {tabs.map(tab => (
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

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'plans' && <PlansTab />}
          {activeTab === 'revenue' && <RevenueTab />}
          {activeTab === 'referrals' && <ReferralsTab />}
          {activeTab === 'affiliate' && <AffiliateTab />}
        </motion.div>
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedUpgradePlan && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowUpgradeModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-bnb-dark border border-bnb-silver/20 rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-bnb-cream">Upgrade Plan</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUpgradeModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <p className="text-bnb-silver">
                Are you sure you want to upgrade to the {subscriptionPlans.find(p => p.id === selectedUpgradePlan)?.name} plan?
              </p>
              
              <div className="flex justify-between items-center p-4 bg-bnb-glass/50 rounded-lg">
                <div>
                  <p className="text-sm text-bnb-silver">New monthly cost:</p>
                  <p className="text-lg font-bold text-bnb-cream">
                    {formatCurrency(getUpgradePrice(selectedUpgradePlan).price)}
                  </p>
                </div>
                {getUpgradePrice(selectedUpgradePlan).savings > 0 && (
                  <div className="text-sm text-green-400">
                    Save {formatCurrency(getUpgradePrice(selectedUpgradePlan).savings)}
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowUpgradeModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={confirmUpgrade}
              >
                Upgrade
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowCancelModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-bnb-dark border border-bnb-silver/20 rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-bnb-cream">Cancel Subscription</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCancelModal(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <p className="text-bnb-silver">
                Are you sure you want to cancel your subscription? You will lose access to premium features.
              </p>
              
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowCancelModal(false)}
                >
                  Keep Plan
                </Button>
                <Button
                  variant="danger"
                  onClick={confirmCancel}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
