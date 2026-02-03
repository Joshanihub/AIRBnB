'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  CreditCard,
  Calendar,
  Home,
  Activity,
  Bell,
  ArrowUp,
  ArrowDown,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  BarChart3,
  PieChart,
  Target
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

interface DashboardStats {
  totalRevenue: number;
  totalBookings: number;
  activeProperties: number;
  occupancyRate: number;
  pendingCheckins: number;
  pendingCheckouts: number;
  monthlyGrowth: number;
  averageRating: number;
  revenueData?: number[];
}

interface RecentBooking {
  id: number;
  guest_name: string;
  room_name: string;
  check_in: string;
  check_out: string;
  status: string;
  total_amount: number;
}

interface PropertyPerformance {
  id: number;
  name: string;
  occupancy: number;
  revenue: number;
  rating: number;
  status: 'available' | 'occupied' | 'maintenance';
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { hasFeature } = useSubscription();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [properties, setProperties] = useState<PropertyPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, bookingsRes, propertiesRes] = await Promise.all([
        api.get(`/admin/dashboard/stats?range=${timeRange}`),
        api.get('/admin/dashboard/recent-bookings'),
        api.get('/admin/dashboard/properties')
      ]);
      
      setStats(statsRes.data);
      setRecentBookings(bookingsRes.data);
      setProperties(propertiesRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setStats(null);
      setRecentBookings([]);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    { 
      name: 'Total Revenue', 
      value: stats ? `$${stats.totalRevenue.toLocaleString()}` : '$0', 
      icon: <DollarSign className="w-6 h-6" />, 
      color: 'bg-green-500',
      change: stats?.monthlyGrowth || 0,
      trend: 'up'
    },
    { 
      name: 'Active Bookings', 
      value: stats?.totalBookings.toString() || '0', 
      icon: <Calendar className="w-6 h-6" />, 
      color: 'bg-blue-500',
      change: 8.2,
      trend: 'up'
    },
    { 
      name: 'Properties', 
      value: stats?.activeProperties.toString() || '0', 
      icon: <Home className="w-6 h-6" />, 
      color: 'bg-purple-500',
      change: 2,
      trend: 'up'
    },
    { 
      name: 'Occupancy Rate', 
      value: stats ? `${stats.occupancyRate}%` : '0%', 
      icon: <Target className="w-6 h-6" />, 
      color: 'bg-orange-500',
      change: -1.5,
      trend: 'down'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter">Dashboard Overview</h1>
          <p className="text-bnb-silver/60 mt-2">Welcome back, {user?.name}. Here's your property performance.</p>
        </div>
        
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={clsx(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                timeRange === range 
                  ? "bg-bnb-accent text-bnb-cream" 
                  : "bg-white/5 text-bnb-silver hover:bg-white/10"
              )}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="glass-panel p-6 rounded-2xl border-white/5">
            <div className="flex items-start justify-between mb-4">
              <div className={`${kpi.color} p-3 rounded-xl text-white`}>
                {kpi.icon}
              </div>
              <div className={clsx(
                "flex items-center gap-1 text-xs font-bold",
                kpi.trend === 'up' ? 'text-green-400' : 'text-red-400'
              )}>
                {kpi.trend === 'up' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(kpi.change)}%
              </div>
            </div>
            <div>
              <p className="text-sm text-bnb-silver/60 font-medium mb-1">{kpi.name}</p>
              <p className="text-2xl font-bold text-bnb-cream">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{stats?.pendingCheckins || 0}</p>
              <p className="text-sm text-bnb-silver/60">Pending Check-ins</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full" size="sm">
            View Check-ins
          </Button>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{stats?.pendingCheckouts || 0}</p>
              <p className="text-sm text-bnb-silver/60">Pending Check-outs</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full" size="sm">
            View Check-outs
          </Button>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-bnb-cream">{stats?.averageRating || 0}</p>
              <p className="text-sm text-bnb-silver/60">Average Rating</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full" size="sm">
            View Reviews
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Bookings */}
        <div className="glass-panel p-8 rounded-2xl border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-bnb-cream">Recent Bookings</h3>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          <div className="space-y-4">
            {recentBookings.slice(0, 5).map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                <div>
                  <p className="font-semibold text-bnb-cream">{booking.guest_name}</p>
                  <p className="text-sm text-bnb-silver/60">{booking.room_name}</p>
                  <p className="text-xs text-bnb-silver/40">
                    {new Date(booking.check_in).toLocaleDateString()} - {new Date(booking.check_out).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-bnb-cream">${booking.total_amount}</p>
                  <span className={clsx(
                    "inline-flex items-center gap-1 text-xs font-bold",
                    booking.status === 'confirmed' ? 'text-green-400' : 'text-yellow-400'
                  )}>
                    {booking.status === 'confirmed' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Property Performance */}
        <div className="glass-panel p-8 rounded-2xl border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-bnb-cream">Property Performance</h3>
            <Button variant="ghost" size="sm">Manage</Button>
          </div>
          <div className="space-y-4">
            {properties.map((property) => (
              <div key={property.id} className="p-4 bg-white/5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-bnb-cream">{property.name}</p>
                  <span className={clsx(
                    "px-2 py-1 rounded-lg text-xs font-bold",
                    property.status === 'occupied' ? 'bg-green-500/20 text-green-400' :
                    property.status === 'available' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-orange-500/20 text-orange-400'
                  )}>
                    {property.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-bnb-silver/60">Occupancy</p>
                    <p className="font-bold text-bnb-cream">{property.occupancy}%</p>
                  </div>
                  <div>
                    <p className="text-bnb-silver/60">Revenue</p>
                    <p className="font-bold text-bnb-cream">${property.revenue}</p>
                  </div>
                  <div>
                    <p className="text-bnb-silver/60">Rating</p>
                    <p className="font-bold text-bnb-cream">{property.rating}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="glass-panel p-8 rounded-2xl border-white/5">
          <h3 className="text-lg font-bold text-bnb-cream mb-6">Revenue Overview</h3>
          <div className="h-64 bg-white/5 rounded-xl flex items-end justify-between p-4 gap-2">
            {stats && stats.revenueData ? stats.revenueData.map((h, i) => (
              <div 
                key={i} 
                style={{ height: `${h}%` }} 
                className="w-full bg-bnb-accent/20 hover:bg-bnb-accent transition-colors rounded-t-sm"
              ></div>
            )) : [40, 70, 45, 90, 65, 80, 50, 60, 85, 40, 75, 95].map((h, i) => (
              <div 
                key={i} 
                style={{ height: `${h}%` }} 
                className="w-full bg-bnb-accent/20 hover:bg-bnb-accent transition-colors rounded-t-sm"
              ></div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-bnb-silver/40 font-medium">
            <span>Jan</span><span>Mar</span><span>Jun</span><span>Sep</span><span>Dec</span>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-2xl border-white/5">
          <h3 className="text-lg font-bold text-bnb-cream mb-6">Occupancy Trends</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48 rounded-full border-[16px] border-white/10 flex items-center justify-center">
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-bnb-accent border-t-transparent border-l-transparent rotate-45"
              ></div>
              <div className="text-center">
                <p className="text-3xl font-bold text-bnb-cream">{stats?.occupancyRate || 0}%</p>
                <p className="text-xs text-bnb-silver/40 uppercase font-bold tracking-wider">Occupied</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
