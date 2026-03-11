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
  ChevronRight,
  Activity,
  Bell
} from 'lucide-react';
import Link from 'next/link';
import { useAuth, useSuperAdminAuth } from '@/hooks/useUnifiedAuth';
import { CurrencySelector } from '@/components/ui/CurrencySelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { clsx } from 'clsx';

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
    name: 'System & Analytics',
    items: [
      { name: 'System Configuration', href: '/super-admin/system', icon: Settings },
      { name: 'Analytics', href: '/super-admin/analytics', icon: TrendingUp },
      { name: 'Audit Logs', href: '/super-admin/audit-logs', icon: FileText },
      { name: 'Health', href: '/super-admin/health', icon: Activity },
    ]
  },
  {
    name: 'Financial',
    items: [
      { name: 'Payments', href: '/super-admin/payments', icon: CreditCard },
      { name: 'Subscriptions', href: '/super-admin/subscriptions', icon: Shield },
    ]
  },
  {
    name: 'Settings',
    items: [
      { name: 'Admin Settings', href: '/super-admin/settings', icon: Settings },
    ]
  }
];

function SidebarContent({ pathname, expandedCategories, toggleCategory, handleLogout, user, onClose }: {
  pathname: string;
  expandedCategories: string[];
  toggleCategory: (name: string) => void;
  handleLogout: () => void;
  user: any;
  onClose?: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 flex items-center justify-between border-b border-bnb-silver/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-bnb-accent rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/30">
            <span className="text-white text-base font-black">S</span>
          </div>
          <div>
            <span className="text-bnb-cream font-bold text-base tracking-tight">Super Admin</span>
            <p className="text-[9px] uppercase tracking-widest font-bold text-bnb-accent">Platform Control</p>
          </div>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1.5 text-bnb-silver hover:text-bnb-cream transition-colors">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto custom-scrollbar">
        {menuCategories.map((category) => {
          const isExpanded = expandedCategories.includes(category.name);
          const hasActiveItem = category.items.some(item => pathname === item.href);

          return (
            <div key={category.name} className="mb-3">
              <button
                onClick={() => toggleCategory(category.name)}
                className={clsx(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all duration-200',
                  hasActiveItem
                    ? 'text-bnb-accent'
                    : 'text-bnb-silver/50 hover:text-bnb-silver'
                )}
              >
                <span>{category.name}</span>
                {isExpanded
                  ? <ChevronDown className="w-3.5 h-3.5 transition-transform" />
                  : <ChevronRight className="w-3.5 h-3.5 transition-transform" />
                }
              </button>

              {isExpanded && (
                <div className="mt-1 space-y-0.5">
                  {category.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={clsx(
                          'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ml-2',
                          isActive
                            ? 'bg-bnb-accent text-white shadow-lg shadow-bnb-accent/30'
                            : 'text-bnb-silver/80 hover:bg-bnb-silver/10 hover:text-bnb-cream'
                        )}
                      >
                        <item.icon className={clsx('w-4 h-4 shrink-0', isActive ? 'text-white' : 'text-bnb-silver/50')} />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="p-4 border-t border-bnb-silver/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-bnb-accent/20 flex items-center justify-center text-bnb-accent font-bold text-sm shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'S'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-bnb-cream truncate">{user?.name || 'Super Admin'}</p>
            <p className="text-[10px] text-bnb-accent uppercase font-bold tracking-widest">Super Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-bnb-silver hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currencySelectorOpen, setCurrencySelectorOpen] = useState(false);
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['Overview', 'User Management', 'System & Analytics']);
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const { user, logout } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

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
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-bnb-accent border-t-transparent animate-spin" />
          <p className="text-bnb-silver text-sm">Verifying access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1917] flex overflow-hidden">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-50 w-64 bg-bnb-dark border-r border-bnb-silver/10 flex flex-col transition-transform duration-300 lg:hidden',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <SidebarContent
          pathname={pathname}
          expandedCategories={expandedCategories}
          toggleCategory={toggleCategory}
          handleLogout={handleLogout}
          user={user}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-bnb-dark border-r border-bnb-silver/10">
        <SidebarContent
          pathname={pathname}
          expandedCategories={expandedCategories}
          toggleCategory={toggleCategory}
          handleLogout={handleLogout}
          user={user}
        />
      </aside>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-bnb-dark/95 backdrop-blur-md border-b border-bnb-silver/10 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-bnb-cream hidden sm:block">
                {menuCategories.flatMap(c => c.items).find(i => i.href === pathname)?.name || 'Super Admin Panel'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSelector
              variant="admin"
              isOpen={languageSelectorOpen}
              onToggle={() => setLanguageSelectorOpen(!languageSelectorOpen)}
              onClose={() => setLanguageSelectorOpen(false)}
            />
            <CurrencySelector
              variant="admin"
              isOpen={currencySelectorOpen}
              onToggle={() => setCurrencySelectorOpen(!currencySelectorOpen)}
              onClose={() => setCurrencySelectorOpen(false)}
            />
            <button className="relative p-2 rounded-lg text-bnb-silver hover:text-bnb-cream hover:bg-bnb-silver/10 transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-bnb-silver/10">
              <div className="w-8 h-8 rounded-xl bg-bnb-accent/20 flex items-center justify-center text-bnb-accent font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <span className="text-sm font-medium text-bnb-cream hidden md:block">{user?.name || 'Super Admin'}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
