'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Home,
  Calendar,
  CreditCard,
  Settings,
  FileText,
  Shield,
  TrendingUp,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { useSuperAdminAuth } from '@/hooks/useSuperAdminAuthSimple';
import { CurrencySelector } from '@/components/ui/CurrencySelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';

const menuCategories = [
  {
    name: 'Overview',
    items: [
      { name: 'Platform Overview', href: '/super-admin', icon: LayoutDashboard },
    ]
  },
  {
    name: 'User Management',
    items: [
      { name: 'Hosts', href: '/super-admin/hosts', icon: Home },
      { name: 'Users', href: '/super-admin/users', icon: Users },
    ]
  },
  {
    name: 'Content Management',
    items: [
      { name: 'Properties', href: '/super-admin/properties', icon: Home },
      { name: 'Bookings', href: '/super-admin/bookings', icon: Calendar },
    ]
  },
  {
    name: 'Financial',
    items: [
      { name: 'Payments', href: '/super-admin/payments', icon: CreditCard },
      { name: 'Subscriptions', href: '/super-admin/subscriptions', icon: FileText },
    ]
  },
  {
    name: 'System & Analytics',
    items: [
      { name: 'Audit Logs', href: '/super-admin/audit-logs', icon: Shield },
      { name: 'Analytics', href: '/super-admin/analytics', icon: TrendingUp },
      { name: 'Settings', href: '/super-admin/settings', icon: Settings },
    ]
  }
];

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currencySelectorOpen, setCurrencySelectorOpen] = useState(false);
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['Overview', 'User Management']);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useSuperAdminAuth();
  const isSuperAdmin = user?.role === 'super_admin' || user?.role === 'SUPER_ADMIN';

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryName) 
        ? prev.filter(name => name !== categoryName)
        : [...prev, categoryName]
    );
  };

  useEffect(() => {
    if (user && !isSuperAdmin) {
      router.push('/super-admin-login');
    }
  }, [user, isSuperAdmin, router]);

  const handleLogout = async () => {
    await logout();
    router.push('/super-admin-login');
  };

  if (!user || !isSuperAdmin) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-gray-800">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <h1 className="text-2xl font-bold text-red-500">Super Admin</h1>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {menuCategories.map((category) => {
                const isExpanded = expandedCategories.includes(category.name);
                const hasActiveItem = category.items.some(item => pathname === item.href);
                
                return (
                  <div key={category.name} className="mb-4">
                    <button
                      onClick={() => toggleCategory(category.name)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md ${
                        hasActiveItem
                          ? 'bg-gray-900 text-white'
                          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }`}
                    >
                      <span className="font-bold text-xs uppercase tracking-wider opacity-60">
                        {category.name}
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 transition-transform" />
                      ) : (
                        <ChevronRight className="w-4 h-4 transition-transform" />
                      )}
                    </button>
                    
                    {isExpanded && (
                      <div className="mt-2 space-y-1">
                        {category.items.map((item) => {
                          const isActive = pathname === item.href;
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              className={`group flex items-center px-6 py-2 text-sm font-medium rounded-md ${
                                isActive
                                  ? 'bg-gray-900 text-white'
                                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                              }`}
                            >
                              <item.icon
                                className={`mr-3 h-4 w-4 ${
                                  isActive ? 'text-red-500' : 'text-gray-400 group-hover:text-gray-300'
                                }`}
                              />
                              {item.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-700 p-4">
            <div className="flex items-center">
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-gray-400">Super Admin</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow bg-gray-800 pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-2xl font-bold text-red-500">Super Admin</h1>
          </div>
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {menuCategories.map((category) => {
              const isExpanded = expandedCategories.includes(category.name);
              const hasActiveItem = category.items.some(item => pathname === item.href);
              
              return (
                <div key={category.name} className="mb-4">
                  <button
                    onClick={() => toggleCategory(category.name)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md ${
                      hasActiveItem
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <span className="font-bold text-xs uppercase tracking-wider opacity-60">
                      {category.name}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 transition-transform" />
                    ) : (
                      <ChevronRight className="w-4 h-4 transition-transform" />
                    )}
                  </button>
                  
                  {isExpanded && (
                    <div className="mt-2 space-y-1">
                      {category.items.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`group flex items-center px-6 py-2 text-sm font-medium rounded-md ${
                              isActive
                                ? 'bg-gray-900 text-white'
                                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                            }`}
                          >
                            <item.icon
                              className={`mr-3 h-4 w-4 ${
                                isActive ? 'text-red-500' : 'text-gray-400 group-hover:text-gray-300'
                              }`}
                            />
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="flex-shrink-0 flex border-t border-gray-700 p-4">
            <div className="flex items-center justify-between w-full">
              <div>
                <p className="text-sm font-medium text-white">{user.name}</p>
                <p className="text-xs text-gray-400">Super Admin</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        <div className="lg:hidden">
          <div className="flex items-center justify-between bg-gray-800 border-b border-gray-700 px-4 py-1.5">
            <div>
              <button
                type="button"
                className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSelector variant="admin" isOpen={languageSelectorOpen} onToggle={() => setLanguageSelectorOpen(!languageSelectorOpen)} onClose={() => setLanguageSelectorOpen(false)} />
              <CurrencySelector variant="admin" isOpen={currencySelectorOpen} onToggle={() => setCurrencySelectorOpen(!currencySelectorOpen)} onClose={() => setCurrencySelectorOpen(false)} />
              <h1 className="text-lg font-semibold text-white">Super Admin Panel</h1>
            </div>
          </div>
        </div>

        <main className="flex-1 relative overflow-y-auto">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
