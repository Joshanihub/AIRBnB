'use client';

import { useState, useEffect } from 'react';
import { useSuperAdminAuth } from '@/hooks/useSuperAdminAuthSimple';
import api from '@/services/api';
import { 
  Users, 
  Home, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  DollarSign,
  UserPlus,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface PlatformOverview {
  totals: {
    totalUsers: number;
    totalHosts: number;
    totalProperties: number;
    totalActiveSubscriptions: number;
    totalRevenue: number;
    bookingConversionRate: number;
  };
  currentPeriod: {
    revenue: number;
    newUsers: number;
    newHosts: number;
    bookings: number;
    newSubscriptions: number;
  };
  change: {
    revenueChange: number;
    userGrowth: number;
    hostGrowth: number;
    bookingVelocity: number;
    subscriptionGrowth: number;
  };
}

export default function SuperAdminDashboard() {
  const [overview, setOverview] = useState<PlatformOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user, loading } = useSuperAdminAuth();

  useEffect(() => {
    // Check for gatekeeper token on page load
    const gatekeeperToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('super_admin_gatekeeper='))
      ?.split('=')[1];

    if (!gatekeeperToken || gatekeeperToken !== 'dev-gatekeeper-secret-key-2024') {
      setError('Gatekeeper access required. Redirecting...');
      // Instant redirect - no timeout
      window.location.replace('/super-admin-login');
      return;
    }

    if (user) {
      fetchPlatformOverview();
    }
  }, [user]);

  const fetchPlatformOverview = async () => {
    try {
      const response = await api.get('/auth/super-admin/overview');
      setOverview(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return 'text-green-500';
    if (change < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return '↗';
    if (change < 0) return '↘';
    return '→';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
        <p className="font-medium">Error loading dashboard</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!overview) {
    return null;
  }

  const stats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(overview.totals.totalRevenue),
      change: overview.change.revenueChange,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Total Users',
      value: formatNumber(overview.totals.totalUsers),
      change: overview.change.userGrowth,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Hosts',
      value: formatNumber(overview.totals.totalHosts),
      change: overview.change.hostGrowth,
      icon: Home,
      color: 'bg-purple-500',
    },
    {
      title: 'Active Properties',
      value: formatNumber(overview.totals.totalProperties),
      change: overview.change.bookingVelocity,
      icon: Home,
      color: 'bg-yellow-500',
    },
    {
      title: 'Active Subscriptions',
      value: formatNumber(overview.totals.totalActiveSubscriptions),
      change: overview.change.subscriptionGrowth,
      icon: CreditCard,
      color: 'bg-indigo-500',
    },
    {
      title: 'Booking Conversion',
      value: `${overview.totals.bookingConversionRate}%`,
      change: overview.change.bookingVelocity,
      icon: TrendingUp,
      color: 'bg-pink-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Platform Overview</h1>
        <p className="text-gray-400 mt-2">Monitor your entire platform performance at a glance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                <div className={`flex items-center mt-2 text-sm ${getChangeColor(stat.change)}`}>
                  <span>{getChangeIcon(stat.change)}</span>
                  <span className="ml-1">{Math.abs(stat.change)}%</span>
                  <span className="ml-1 text-gray-500">vs last period</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${stat.color} bg-opacity-20`}>
                <stat.icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Period Performance */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Current Period Performance</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">New Users</span>
              <span className="text-white font-medium">{overview.currentPeriod.newUsers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">New Hosts</span>
              <span className="text-white font-medium">{overview.currentPeriod.newHosts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Bookings</span>
              <span className="text-white font-medium">{overview.currentPeriod.bookings}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Revenue</span>
              <span className="text-white font-medium">{formatCurrency(overview.currentPeriod.revenue)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">New Subscriptions</span>
              <span className="text-white font-medium">{overview.currentPeriod.newSubscriptions}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/super-admin/hosts?status=pending"
              className="flex items-center justify-between p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg hover:bg-yellow-900/30 transition-colors"
            >
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-yellow-500 mr-3" />
                <span className="text-white">Pending Host Approvals</span>
              </div>
              <span className="text-yellow-500">→</span>
            </a>
            <a
              href="/super-admin/payments?status=failed"
              className="flex items-center justify-between p-3 bg-red-900/20 border border-red-500/30 rounded-lg hover:bg-red-900/30 transition-colors"
            >
              <div className="flex items-center">
                <CreditCard className="h-5 w-5 text-red-500 mr-3" />
                <span className="text-white">Failed Payments</span>
              </div>
              <span className="text-red-500">→</span>
            </a>
            <a
              href="/super-admin/audit-logs"
              className="flex items-center justify-between p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg hover:bg-blue-900/30 transition-colors"
            >
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-blue-500 mr-3" />
                <span className="text-white">View Audit Logs</span>
              </div>
              <span className="text-blue-500">→</span>
            </a>
            <a
              href="/super-admin/users"
              className="flex items-center justify-between p-3 bg-green-900/20 border border-green-500/30 rounded-lg hover:bg-green-900/30 transition-colors"
            >
              <div className="flex items-center">
                <UserPlus className="h-5 w-5 text-green-500 mr-3" />
                <span className="text-white">Manage Users</span>
              </div>
              <span className="text-green-500">→</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
