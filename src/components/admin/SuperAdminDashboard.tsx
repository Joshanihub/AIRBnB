/**
 * Super Admin Dashboard
 * Comprehensive admin interface with security and monitoring
 */

'use client';

import { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Home, 
  CreditCard, 
  Settings, 
  Activity,
  AlertTriangle,
  TrendingUp,
  Eye,
  Lock,
  Database,
  Bell,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface AdminStats {
  totalUsers: number;
  totalHosts: number;
  totalProperties: number;
  totalBookings: number;
  activeSubscriptions: number;
  revenue: number;
  pendingApprovals: number;
  securityAlerts: number;
}

interface RecentActivity {
  id: string;
  type: 'login' | 'booking' | 'registration' | 'security';
  description: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

// StatCard component moved outside of render
const StatCard = ({ title, value, icon: Icon, color, change }: any) => (
  <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
        {change && (
          <p className={`text-sm mt-2 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {change >= 0 ? '+' : ''}{change}% from last month
          </p>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalHosts: 0,
    totalProperties: 0,
    totalBookings: 0,
    activeSubscriptions: 0,
    revenue: 0,
    pendingApprovals: 0,
    securityAlerts: 0
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        window.location.href = '/';
        return;
      }

      const [statsRes, activityRes] = await Promise.all([
        fetch('/api/v1/admin/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/v1/admin/activity', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }

      if (activityRes.ok) {
        const activityData = await activityRes.json();
        setRecentActivity(activityData.data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  // Fetch dashboard data
  useEffect(() => {
    // Defer fetchDashboardData to avoid synchronous setState within effect
    const timeoutId = setTimeout(() => fetchDashboardData(), 0);
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => {
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    toast.success('Logged out successfully');
    window.location.href = '/';
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'properties', label: 'Properties', icon: Home },
    { id: 'bookings', label: 'Bookings', icon: CreditCard },
    { id: 'subscriptions', label: 'Subscriptions', icon: TrendingUp },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'audit', label: 'Audit Logs', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-gray-800 border-r border-gray-700 transition-all duration-300`}>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-2 ${!sidebarOpen && 'hidden'}`}>
              <Shield className="w-8 h-8 text-red-500" />
              <span className="text-white font-bold text-lg">Admin</span>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav className="mt-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                  activeSection === item.id
                    ? 'bg-gray-700 text-white border-r-2 border-red-500'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Super Admin Dashboard</h1>
              <p className="text-gray-400 mt-1">System overview and management</p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-400 hover:text-white">
                <Bell className="w-5 h-5" />
                {stats.securityAlerts > 0 && (
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Super Admin</p>
                  <p className="text-gray-400 text-xs">admin@bnb.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-8">
          {activeSection === 'overview' && (
            <div>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                  title="Total Users"
                  value={stats.totalUsers.toLocaleString()}
                  icon={Users}
                  color="bg-blue-500"
                  change={12}
                />
                <StatCard
                  title="Total Properties"
                  value={stats.totalProperties.toLocaleString()}
                  icon={Home}
                  color="bg-green-500"
                  change={8}
                />
                <StatCard
                  title="Active Bookings"
                  value={stats.totalBookings.toLocaleString()}
                  icon={CreditCard}
                  color="bg-purple-500"
                  change={15}
                />
                <StatCard
                  title="Monthly Revenue"
                  value={`$${stats.revenue.toLocaleString()}`}
                  icon={TrendingUp}
                  color="bg-yellow-500"
                  change={23}
                />
              </div>

              {/* Additional Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                  title="Active Hosts"
                  value={stats.totalHosts.toLocaleString()}
                  icon={Users}
                  color="bg-indigo-500"
                  change={5}
                />
                <StatCard
                  title="Subscriptions"
                  value={stats.activeSubscriptions.toLocaleString()}
                  icon={CreditCard}
                  color="bg-pink-500"
                  change={18}
                />
                <StatCard
                  title="Pending Approvals"
                  value={stats.pendingApprovals.toLocaleString()}
                  icon={AlertTriangle}
                  color="bg-orange-500"
                  change={-2}
                />
              </div>

              {/* Recent Activity */}
              <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
                <div className="space-y-4">
                  {recentActivity.slice(0, 10).map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                          activity.severity === 'high' ? 'bg-red-500' :
                          activity.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}>
                          {activity.type === 'security' && <Lock className="w-4 h-4 text-white" />}
                          {activity.type === 'login' && <Eye className="w-4 h-4 text-white" />}
                          {activity.type === 'booking' && <CreditCard className="w-4 h-4 text-white" />}
                          {activity.type === 'registration' && <Users className="w-4 h-4 text-white" />}
                        </div>
                        <div>
                          <p className="text-white font-medium">{activity.description}</p>
                          <p className="text-gray-400 text-sm">{activity.timestamp}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        activity.severity === 'high' ? 'bg-red-500 text-white' :
                        activity.severity === 'medium' ? 'bg-yellow-500 text-black' : 'bg-blue-500 text-white'
                      }`}>
                        {activity.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Placeholder for other sections */}
          {activeSection !== 'overview' && (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
              <div className="text-gray-400">
                <Activity className="w-12 h-12 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">{activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} Section</h2>
                <p>This section is under development.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
