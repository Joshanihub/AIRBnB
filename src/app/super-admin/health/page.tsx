'use client';

import { useState, useEffect } from 'react';
import { useSuperAdminAuth } from '@/hooks/useSuperAdminAuthSimple';
import api from '@/services/api';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Users, 
  CreditCard, 
  Home,
  Database,
  TrendingUp,
  Clock
} from 'lucide-react';

interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  issues: string[];
  metrics: {
    users: {
      total: number;
      active24h: number;
    };
    bookings: {
      total: number;
    };
    payments: {
      failed24h: number;
      revenue7days: number;
      transactions7days: number;
    };
    system: {
      pendingHostApprovals: number;
      errors24h: number;
      databaseConnections: number;
    };
    timestamp: string;
  };
}

const StatusIndicator = ({ status }: { status: string }) => {
  const colors = {
    healthy: 'bg-green-500',
    warning: 'bg-yellow-500',
    critical: 'bg-red-500'
  };

  return (
    <div className={`w-3 h-3 rounded-full ${colors[status as keyof typeof colors]}`} />
  );
};

const MetricCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  status = 'normal' 
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: any;
  trend?: number;
  status?: 'normal' | 'warning' | 'critical';
}) => {
  const statusColors = {
    normal: 'border-gray-700',
    warning: 'border-yellow-500/30 bg-yellow-900/10',
    critical: 'border-red-500/30 bg-red-900/10'
  };

  return (
    <div className={`bg-gray-800 rounded-lg p-6 border ${statusColors[status]}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-blue-500/20 rounded-lg">
          <Icon className="h-6 w-6 text-blue-500" />
        </div>
        {trend && (
          <span className={`text-sm font-medium ${
            trend > 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-gray-400 text-sm mt-1">{title}</p>
      {subtitle && (
        <p className="text-gray-500 text-xs mt-2">{subtitle}</p>
      )}
    </div>
  );
};

export default function SystemHealthPage() {
  const { hasAccess } = useSuperAdminAuth();
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchHealth = async () => {
    try {
      const response = await api.get('/super-admin/health');
      setHealth(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch system health');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasAccess) return;
    
    fetchHealth();
    
    if (autoRefresh) {
      const interval = setInterval(fetchHealth, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [hasAccess, autoRefresh]);

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Access denied. Super Admin privileges required.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg">
        <p className="font-medium">Error loading system health</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!health) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">System Health</h1>
          <p className="text-gray-400 mt-2">Monitor platform performance and detect issues</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <StatusIndicator status={health.status} />
            <span className="text-white font-medium capitalize">{health.status}</span>
          </div>
          
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-4 py-2 rounded-lg border ${
              autoRefresh 
                ? 'bg-blue-500 border-blue-500 text-white' 
                : 'border-gray-700 text-gray-400 hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Auto Refresh
            </div>
          </button>
          
          <button
            onClick={fetchHealth}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Issues Alert */}
      {health.issues.length > 0 && (
        <div className={`border rounded-lg p-4 ${
          health.status === 'critical' 
            ? 'bg-red-900/20 border-red-500' 
            : 'bg-yellow-900/20 border-yellow-500'
        }`}>
          <div className="flex items-center gap-3">
            <AlertTriangle className={`w-5 h-5 ${
              health.status === 'critical' ? 'text-red-500' : 'text-yellow-500'
            }`} />
            <div>
              <h3 className={`font-medium ${
                health.status === 'critical' ? 'text-red-400' : 'text-yellow-400'
              }`}>
                Issues Detected
              </h3>
              <ul className="text-sm text-gray-400 mt-1 space-y-1">
                {health.issues.map((issue, index) => (
                  <li key={index}>• {issue}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Users"
          value={health.metrics.users.total.toLocaleString()}
          subtitle={`${health.metrics.users.active24h} active in last 24h`}
          icon={Users}
        />
        
        <MetricCard
          title="Total Bookings"
          value={health.metrics.bookings.total.toLocaleString()}
          icon={Home}
        />
        
        <MetricCard
          title="Failed Payments (24h)"
          value={health.metrics.payments.failed24h}
          subtitle={`${health.metrics.payments.transactions7days} transactions in 7 days`}
          icon={CreditCard}
          status={health.metrics.payments.failed24h > 10 ? 'warning' : 'normal'}
        />
        
        <MetricCard
          title="Pending Host Approvals"
          value={health.metrics.system.pendingHostApprovals}
          icon={CheckCircle}
          status={health.metrics.system.pendingHostApprovals > 50 ? 'warning' : 'normal'}
        />
      </div>

      {/* Revenue & System Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Revenue (7 Days)</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Total Revenue</span>
              <span className="text-white font-medium">
                ${(health.metrics.payments.revenue7days / 100).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Transactions</span>
              <span className="text-white font-medium">
                {health.metrics.payments.transactions7days}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Average Transaction</span>
              <span className="text-white font-medium">
                ${health.metrics.payments.transactions7days > 0 
                  ? Math.round(health.metrics.payments.revenue7days / health.metrics.payments.transactions7days / 100)
                  : 0}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">System Metrics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Database Connections</span>
              <span className="text-white font-medium">
                {health.metrics.system.databaseConnections}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">System Errors (24h)</span>
              <span className={`font-medium ${
                health.metrics.system.errors24h > 20 ? 'text-red-400' : 'text-white'
              }`}>
                {health.metrics.system.errors24h}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Last Updated</span>
              <span className="text-white font-medium">
                {new Date(health.metrics.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
