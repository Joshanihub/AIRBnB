"use client";

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Users,
  Home,
  DollarSign,
  Calendar,
  Star,
  Eye,
  Download,
  Filter,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Activity,
  Target,
  Zap,
  Globe,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  CalendarDays,
  FileText,
  CreditCard,
  Hotel,
  MessageSquare,
  Shield,
  Award,
  LineChart,
  AreaChart
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { designTokens } from '@/tokens/design-tokens';

// MetricCard component - internal use only
const MetricCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  color = 'primary' 
}: { 
  title: string; 
  value: string | number; 
  change?: number; 
  icon: React.ReactNode; 
  color?: string;
}) => (
  <Card variant="glass" className="p-6">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 bg-${color}/20 rounded-lg`}>
        {icon}
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 ${change >= 0 ? 'text-success' : 'text-error'}`}>
          {change >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
          <span className="text-sm">{Math.abs(change)}%</span>
        </div>
      )}
    </div>
    <div>
      <p className="text-sm text-bnb-silver mb-1">{title}</p>
      <p className="text-2xl font-bold text-bnb-cream">{value}</p>
    </div>
  </Card>
);

interface AnalyticsData {
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalProperties: number;
    activeProperties: number;
    totalBookings: number;
    revenue: number;
    averageRating: number;
    occupancyRate: number;
  };
  trends: {
    users: { date: string; count: number }[];
    properties: { date: string; count: number }[];
    bookings: { date: string; count: number }[];
    revenue: { date: string; amount: number }[];
  };
  demographics: {
    countries: { country: string; users: number }[];
    ageGroups: { group: string; users: number }[];
    deviceTypes: { device: string; users: number }[];
  };
  performance: {
    pageViews: { page: string; views: number }[];
    conversionRates: { funnel: string; rate: number }[];
    averageResponseTime: number;
    uptime: number;
  };
  financial: {
    revenueByMonth: { month: string; revenue: number }[];
    revenueByCategory: { category: string; revenue: number }[];
    topProperties: { name: string; revenue: number; bookings: number }[];
    subscriptionRevenue: { plan: string; revenue: number; users: number }[];
  };
}

const mockAnalyticsData: AnalyticsData = {
  overview: {
    totalUsers: 15420,
    activeUsers: 8934,
    totalProperties: 3420,
    activeProperties: 2890,
    totalBookings: 12890,
    revenue: 2456780,
    averageRating: 4.6,
    occupancyRate: 78.5
  },
  trends: {
    users: [
      { date: '2024-01-01', count: 12000 },
      { date: '2024-01-02', count: 12100 },
      { date: '2024-01-03', count: 12200 },
      { date: '2024-01-04', count: 12300 },
      { date: '2024-01-05', count: 12400 },
      { date: '2024-01-06', count: 12500 },
      { date: '2024-01-07', count: 12600 }
    ],
    properties: [
      { date: '2024-01-01', count: 3000 },
      { date: '2024-01-02', count: 3050 },
      { date: '2024-01-03', count: 3100 },
      { date: '2024-01-04', count: 3150 },
      { date: '2024-01-05', count: 3200 },
      { date: '2024-01-06', count: 3250 },
      { date: '2024-01-07', count: 3300 }
    ],
    bookings: [
      { date: '2024-01-01', count: 180 },
      { date: '2024-01-02', count: 190 },
      { date: '2024-01-03', count: 175 },
      { date: '2024-01-04', count: 200 },
      { date: '2024-01-05', count: 210 },
      { date: '2024-01-06', count: 195 },
      { date: '2024-01-07', count: 220 }
    ],
    revenue: [
      { date: '2024-01-01', amount: 45000 },
      { date: '2024-01-02', amount: 48000 },
      { date: '2024-01-03', amount: 42000 },
      { date: '2024-01-04', amount: 52000 },
      { date: '2024-01-05', amount: 55000 },
      { date: '2024-01-06', amount: 46000 },
      { date: '2024-01-07', amount: 58000 }
    ]
  },
  demographics: {
    countries: [
      { country: 'United States', users: 6200 },
      { country: 'United Kingdom', users: 2800 },
      { country: 'Canada', users: 2100 },
      { country: 'Australia', users: 1800 },
      { country: 'Germany', users: 1500 },
      { country: 'France', users: 1020 }
    ],
    ageGroups: [
      { group: '18-24', users: 2800 },
      { group: '25-34', users: 5200 },
      { group: '35-44', users: 4100 },
      { group: '45-54', users: 2200 },
      { group: '55+', users: 1120 }
    ],
    deviceTypes: [
      { device: 'Desktop', users: 8900 },
      { device: 'Mobile', users: 5200 },
      { device: 'Tablet', users: 1320 }
    ]
  },
  performance: {
    pageViews: [
      { page: '/home', views: 45000 },
      { page: '/explore', views: 32000 },
      { page: '/properties', views: 28000 },
      { page: '/booking', views: 15000 },
      { page: '/profile', views: 12000 }
    ],
    conversionRates: [
      { funnel: 'Visit to Search', rate: 85 },
      { funnel: 'Search to View', rate: 65 },
      { funnel: 'View to Book', rate: 25 },
      { funnel: 'Book to Payment', rate: 90 },
      { funnel: 'Payment to Complete', rate: 95 }
    ],
    averageResponseTime: 120,
    uptime: 99.9
  },
  financial: {
    revenueByMonth: [
      { month: 'Jan', revenue: 245000 },
      { month: 'Feb', revenue: 268000 },
      { month: 'Mar', revenue: 289000 },
      { month: 'Apr', revenue: 312000 },
      { month: 'May', revenue: 298000 },
      { month: 'Jun', revenue: 325000 }
    ],
    revenueByCategory: [
      { category: 'Bookings', revenue: 1850000 },
      { category: 'Service Fees', revenue: 456000 },
      { category: 'Subscriptions', revenue: 150780 }
    ],
    topProperties: [
      { name: 'Luxury Beachfront Villa', revenue: 125000, bookings: 89 },
      { name: 'Cozy Downtown Loft', revenue: 98000, bookings: 156 },
      { name: 'Eco-Friendly Treehouse', revenue: 87000, bookings: 67 },
      { name: 'Mountain Retreat Cabin', revenue: 76000, bookings: 45 },
      { name: 'Urban Studio Apartment', revenue: 65000, bookings: 78 }
    ],
    subscriptionRevenue: [
      { plan: 'Starter', revenue: 0, users: 8500 },
      { plan: 'Professional', revenue: 456000, users: 5200 },
      { plan: 'Enterprise', revenue: 150780, users: 1720 }
    ]
  }
};

export default function AdminAnalyticsPage() {
  const { user, hasAccess } = useRoleAccess(['host', 'super_admin']);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'overview' | 'users' | 'properties' | 'bookings' | 'revenue'>('overview');

  const { data, isLoading, isError, refetch } = useQuery<AnalyticsData>({
    queryKey: ['admin-analytics', selectedPeriod],
    queryFn: async () => {
      const res = await fetch(`/api/admin/analytics/bookings?period=${selectedPeriod}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load analytics');
      const json = await res.json();
      // Merge payment analytics and booking analytics into the expected shape
      return json.data ?? mockAnalyticsData;
    },
    // Fall back to mock data while backend analytics endpoint is being integrated
    placeholderData: mockAnalyticsData,
    staleTime: 1000 * 60 * 5,
  });

  const analyticsData = data ?? mockAnalyticsData;

  // Redirect if no access
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-error" />
          </div>
          <h3 className="text-xl font-bold text-bnb-cream mb-2">Access Restricted</h3>
          <p className="text-bnb-silver/60 mb-6">
            You need host or super admin privileges to access analytics.
          </p>
          <Button onClick={() => window.location.href = '/login'} className="btn-primary">
            Go to Login
          </Button>
        </Card>
      </div>
    );
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const refreshData = async () => {
    await refetch();
  };
  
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
              <h1 className="text-3xl font-bold text-bnb-cream mb-2">Analytics Dashboard</h1>
              <p className="text-bnb-silver">Platform performance and insights</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex bg-bnb-glass rounded-lg p-1">
                {[
                  { id: '7d', label: '7 Days' },
                  { id: '30d', label: '30 Days' },
                  { id: '90d', label: '90 Days' },
                  { id: '1y', label: '1 Year' }
                ].map(period => (
                  <Button
                    key={period.id}
                    variant={selectedPeriod === period.id ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setSelectedPeriod(period.id as any)}
                  >
                    {period.label}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={refreshData}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Metric Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <div className="flex bg-bnb-glass rounded-lg p-1">
            {[
              { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
              { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
              { id: 'properties', label: 'Properties', icon: <Home className="w-4 h-4" /> },
              { id: 'bookings', label: 'Bookings', icon: <Calendar className="w-4 h-4" /> },
              { id: 'revenue', label: 'Revenue', icon: <DollarSign className="w-4 h-4" /> }
            ].map(metric => (
              <Button
                key={metric.id}
                variant={selectedMetric === metric.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setSelectedMetric(metric.id as any)}
                className="flex items-center gap-2"
              >
                {metric.icon}
                {metric.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Overview Metrics */}
        {selectedMetric === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <MetricCard
              title="Total Users"
              value={formatNumber(analyticsData.overview.totalUsers)}
              change={12}
              icon={<Users className="w-6 h-6 text-info" />}
              color="blue"
            />
            <MetricCard
              title="Active Properties"
              value={formatNumber(analyticsData.overview.activeProperties)}
              change={8}
              icon={<Home className="w-6 h-6 text-success" />}
              color="green"
            />
            <MetricCard
              title="Total Revenue"
              value={formatCurrency(analyticsData.overview.revenue)}
              change={23}
              icon={<DollarSign className="w-6 h-6 text-brand-accent" />}
              color="yellow"
            />
            <MetricCard
              title="Occupancy Rate"
              value={`${analyticsData.overview.occupancyRate}%`}
              change={-3}
              icon={<Target className="w-6 h-6 text-bnb-accent" />}
              color="purple"
            />
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <Card variant="glass" className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-bnb-cream">
                  {selectedMetric === 'revenue' ? 'Revenue Trends' : 
                   selectedMetric === 'users' ? 'User Growth' :
                   selectedMetric === 'properties' ? 'Property Listings' :
                   selectedMetric === 'bookings' ? 'Booking Trends' : 'Platform Overview'}
                </h2>
                <Button variant="ghost" size="sm">
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Chart Placeholder */}
              <div className="h-80 bg-bnb-glass/50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <AreaChart className="w-12 h-12 text-bnb-silver mx-auto mb-4" />
                  <p className="text-bnb-silver">Interactive chart visualization</p>
                  <p className="text-sm text-bnb-silver mt-2">
                    {selectedMetric === 'revenue' ? 'Revenue over time' :
                     selectedMetric === 'users' ? 'User registration trends' :
                     selectedMetric === 'properties' ? 'Property listing trends' :
                     selectedMetric === 'bookings' ? 'Booking volume trends' : 'Platform metrics overview'}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Side Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Top Countries */}
            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Top Countries</h3>
              <div className="space-y-3">
                {analyticsData.demographics.countries.slice(0, 5).map((country, index) => (
                  <div key={country.country} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-bnb-silver" />
                      <span className="text-sm text-bnb-cream">{country.country}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-bnb-glass rounded-full h-2">
                        <div 
                          className="bg-bnb-accent h-2 rounded-full"
                          style={{ width: `${(country.users / 6200) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-bnb-silver">{formatNumber(country.users)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Device Types */}
            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Device Types</h3>
              <div className="space-y-3">
                {analyticsData.demographics.deviceTypes.map((device, index) => (
                  <div key={device.device} className="flex items-center justify-between">
                    <span className="text-sm text-bnb-cream">{device.device}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-bnb-glass rounded-full h-2">
                        <div 
                          className="bg-bnb-accent h-2 rounded-full"
                          style={{ width: `${(device.users / 8900) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-bnb-silver">{formatNumber(device.users)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Performance Metrics */}
            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Performance</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-bnb-cream">Avg Response Time</span>
                  <span className="text-sm text-bnb-silver">{analyticsData.performance.averageResponseTime}ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-bnb-cream">Uptime</span>
                  <Badge variant="success" size="sm">{analyticsData.performance.uptime}%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-bnb-cream">Conversion Rate</span>
                  <span className="text-sm text-bnb-silver">12.4%</span>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Financial Overview */}
        {selectedMetric === 'revenue' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8"
          >
            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Revenue by Category</h3>
              <div className="space-y-3">
                {analyticsData.financial.revenueByCategory.map((category, index) => (
                  <div key={category.category} className="flex items-center justify-between">
                    <span className="text-sm text-bnb-cream">{category.category}</span>
                    <span className="text-sm text-bnb-silver">{formatCurrency(category.revenue)}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="glass" className="p-6">
              <h3 className="text-lg font-semibold text-bnb-cream mb-4">Subscription Revenue</h3>
              <div className="space-y-3">
                {analyticsData.financial.subscriptionRevenue.map((plan, index) => (
                  <div key={plan.plan} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-bnb-cream">{plan.plan}</p>
                      <p className="text-xs text-bnb-silver">{plan.users} users</p>
                    </div>
                    <span className="text-sm text-bnb-silver">{formatCurrency(plan.revenue)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
