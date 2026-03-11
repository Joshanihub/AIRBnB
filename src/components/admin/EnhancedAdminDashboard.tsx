'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, 
  Users, 
  Home, 
  DollarSign, 
  TrendingUp, 
  Settings, 
  ChevronDown,
  Menu,
  X,
  Search,
  Filter,
  Download,
  RefreshCw,
  Bell,
  LogOut,
  Globe,
  CreditCard
} from 'lucide-react';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
// import { enhancedCurrencyService } from '@/services/enhanced-currency.service';

interface DashboardStats {
  totalUsers: number;
  activeListings: number;
  totalRevenue: number;
  monthlyGrowth: number;
  conversionRate: number;
  averageRating: number;
}

interface AdminSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  component: React.ReactNode;
}

interface EnhancedAdminDashboardProps {
  currentLanguage: string;
  currentCurrency: string;
  userId: number;
  onLanguageChange: (language: string) => void;
  onCurrencyChange: (currency: string) => void;
}

const EnhancedAdminDashboard: React.FC<EnhancedAdminDashboardProps> = ({
  currentLanguage,
  currentCurrency,
  userId,
  onLanguageChange,
  onCurrencyChange
}) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeListings: 0,
    totalRevenue: 0,
    monthlyGrowth: 0,
    conversionRate: 0,
    averageRating: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(3);

  const loadDashboardStats = useCallback(async () => {
    setIsLoading(true);
    try {
      // Mock data - in real app, fetch from API
      const mockStats: DashboardStats = {
        totalUsers: 1247,
        activeListings: 389,
        totalRevenue: 284750,
        monthlyGrowth: 12.5,
        conversionRate: 3.2,
        averageRating: 4.6
      };

      // Convert revenue to user's preferred currency
      if (currentCurrency !== 'USD') {
        // Mock conversion rates
        const conversionRates: Record<string, number> = {
          EUR: 0.92,
          GBP: 0.79,
          JPY: 110.5,
          CAD: 1.35,
          AUD: 1.52
        };
        
        mockStats.totalRevenue = Math.round(mockStats.totalRevenue * (conversionRates[currentCurrency] || 1));
      }

      setStats(mockStats);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentCurrency]);

  useEffect(() => {
    loadDashboardStats();
  }, [loadDashboardStats]);

  const adminSections: AdminSection[] = [
    {
      id: 'overview',
      title: 'Overview',
      icon: <BarChart3 className="w-5 h-5" />,
      component: <OverviewSection stats={stats} isLoading={isLoading} />
    },
    {
      id: 'users',
      title: 'Users',
      icon: <Users className="w-5 h-5" />,
      component: <UsersSection searchQuery={searchQuery} />
    },
    {
      id: 'listings',
      title: 'Listings',
      icon: <Home className="w-5 h-5" />,
      component: <ListingsSection searchQuery={searchQuery} />
    },
    {
      id: 'revenue',
      title: 'Revenue',
      icon: <DollarSign className="w-5 h-5" />,
      component: <RevenueSection currentCurrency={currentCurrency} userId={userId} />
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: <TrendingUp className="w-5 h-5" />,
      component: <AnalyticsSection />
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: <Settings className="w-5 h-5" />,
      component: <SettingsSection />
    }
  ];

  const currentSection = adminSections.find(section => section.id === activeSection);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              {sidebarOpen && (
                <div>
                  <h1 className="text-lg font-bold text-gray-900">Admin Panel</h1>
                  <p className="text-xs text-gray-500">BNB Platform</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {adminSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === section.id
                  ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {section.icon}
              {sidebarOpen && (
                <span className="font-medium">{section.title}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200 space-y-3">
          {sidebarOpen && (
            <>
              <LanguageSwitcher
                currentLanguage={currentLanguage}
                onLanguageChange={onLanguageChange}
                compact
              />
              <button className="w-full flex items-center space-x-3 px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                <CreditCard className="w-5 h-5" />
                <span className="font-medium">{currentCurrency}</span>
              </button>
            </>
          )}
          <button className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Filter className="w-5 h-5" />
              </button>
              <button 
                onClick={loadDashboardStats}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isLoading}
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Download className="w-5 h-5" />
              </button>
              <div className="relative">
                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Admin User</p>
                  <p className="text-xs text-gray-500">Super Admin</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-2">
                {currentSection?.icon}
                <h1 className="text-2xl font-bold text-gray-900">{currentSection?.title}</h1>
              </div>
              <p className="text-gray-600">
                Manage your {currentSection?.title.toLowerCase()} and monitor performance
              </p>
            </div>

            {/* Dynamic Content */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {currentSection?.component}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Overview Section Component
const OverviewSection: React.FC<{ stats: DashboardStats; isLoading: boolean }> = ({ stats, isLoading }) => {
  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users className="w-6 h-6" />, color: 'blue' },
    { label: 'Active Listings', value: stats.activeListings, icon: <Home className="w-6 h-6" />, color: 'green' },
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: <DollarSign className="w-6 h-6" />, color: 'yellow' },
    { label: 'Monthly Growth', value: `${stats.monthlyGrowth}%`, icon: <TrendingUp className="w-6 h-6" />, color: 'purple' }
  ];

  return (
    <div className="p-6">
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${card.color}-100 text-${card.color}-600`}>
                  {card.icon}
                </div>
                <span className="text-sm text-gray-500">Last 30 days</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{card.value}</div>
              <div className="text-sm text-gray-600">{card.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
          <div className="h-64 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
            <p className="text-gray-500">Chart placeholder</p>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Activity</h3>
          <div className="h-64 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
            <p className="text-gray-500">Chart placeholder</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Users Section Component
const UsersSection: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const mockUsers = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Host', status: 'Active', joined: '2024-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Guest', status: 'Active', joined: '2024-01-20' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Host', status: 'Inactive', joined: '2024-02-01' }
  ];

  const filteredUsers = mockUsers.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-900">User</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Role</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Joined</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div>
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    user.status === 'Active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-600">{user.joined}</td>
                <td className="py-3 px-4">
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Listings Section Component
const ListingsSection: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  return (
    <div className="p-6">
      <div className="text-center py-12">
        <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Listings Management</h3>
        <p className="text-gray-600">Manage and monitor all property listings</p>
      </div>
    </div>
  );
};

// Revenue Section Component
const RevenueSection: React.FC<{ currentCurrency: string; userId: number }> = ({ currentCurrency, userId }) => {
  return (
    <div className="p-6">
      <div className="text-center py-12">
        <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Revenue Analytics</h3>
        <p className="text-gray-600">Current currency: {currentCurrency}</p>
      </div>
    </div>
  );
};

// Analytics Section Component
const AnalyticsSection: React.FC = () => {
  return (
    <div className="p-6">
      <div className="text-center py-12">
        <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Dashboard</h3>
        <p className="text-gray-600">Detailed analytics and insights</p>
      </div>
    </div>
  );
};

// Settings Section Component
const SettingsSection: React.FC = () => {
  return (
    <div className="p-6">
      <div className="text-center py-12">
        <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Settings</h3>
        <p className="text-gray-600">Configure admin panel settings</p>
      </div>
    </div>
  );
};

export default EnhancedAdminDashboard;
