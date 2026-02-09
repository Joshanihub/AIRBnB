'use client';

import { useState, useEffect } from 'react';
import { useSuperAdminAuth } from '@/hooks/useSuperAdminAuthSimple';
import api from '@/services/api';
import { 
  TrendingUp, 
  Users, 
  Home, 
  DollarSign, 
  Globe,
  BarChart3,
  Calendar,
  Download
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface AnalyticsData {
  period: number;
  userGrowth: any[];
  revenueTrends: any[];
  topProperties: Array<{
    id: number;
    name: string;
    owner: string;
    bookings: number;
    rating: number;
  }>;
  geoDistribution: Array<{
    country: string;
    properties: number;
  }>;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function AnalyticsPage() {
  const { hasAccess } = useSuperAdminAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('30');

  const fetchAnalytics = async () => {
    try {
      const response = await api.get(`/super-admin/analytics?period=${period}`);
      setAnalytics(response.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasAccess) return;
    fetchAnalytics();
  }, [hasAccess, period]);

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
        <p className="font-medium">Error loading analytics</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!analytics) {
    return null;
  }

  // Process user growth data
  const userGrowthData = analytics.userGrowth.reduce((acc: any, item: any) => {
    const existing = acc.find((a: any) => a.date === item.date);
    if (existing) {
      if (item.role === 'CLIENT') existing.clients = item.count;
      if (item.role === 'HOST') existing.hosts = item.count;
    } else {
      acc.push({
        date: new Date(item.date).toLocaleDateString(),
        clients: item.role === 'CLIENT' ? item.count : 0,
        hosts: item.role === 'HOST' ? item.count : 0
      });
    }
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Platform Analytics</h1>
          <p className="text-gray-400 mt-2">Deep insights into platform performance and trends</p>
        </div>
        
        <div className="flex items-center gap-4">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          
          <button
            onClick={() => {
              const dataStr = JSON.stringify(analytics, null, 2);
              const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
              const exportFileDefaultName = `analytics-${period}days.json`;
              const linkElement = document.createElement('a');
              linkElement.setAttribute('href', dataUri);
              linkElement.setAttribute('download', exportFileDefaultName);
              linkElement.click();
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* User Growth Chart */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-6">User Growth Over Time</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={userGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#9CA3AF"
                tick={{ fontSize: 12 }}
              />
              <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="clients" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Clients"
              />
              <Line 
                type="monotone" 
                dataKey="hosts" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Hosts"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trends */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-6">Revenue Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.revenueTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9CA3AF"
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#9CA3AF" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="revenue" fill="#10B981" name="Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Geographic Distribution */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-6">Geographic Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.geoDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ country, properties }) => `${country}: ${properties}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="properties"
                >
                  {analytics.geoDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Properties */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-6">Top Performing Properties</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="pb-3 text-gray-400 font-medium">Property</th>
                <th className="pb-3 text-gray-400 font-medium">Owner</th>
                <th className="pb-3 text-gray-400 font-medium">Bookings</th>
                <th className="pb-3 text-gray-400 font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topProperties.map((property, index) => (
                <tr key={property.id} className="border-b border-gray-700/50">
                  <td className="py-3 text-white">{property.name}</td>
                  <td className="py-3 text-gray-400">{property.owner}</td>
                  <td className="py-3 text-white">{property.bookings}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-white">{property.rating || 'N/A'}</span>
                      {property.rating && (
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`text-xs ${
                                i < Math.floor(property.rating) 
                                  ? 'text-yellow-400' 
                                  : 'text-gray-600'
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
