'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  CalendarDays, 
  CreditCard, 
  TrendingDown, 
  BarChart3, 
  Users,
  Settings,
  LogOut,
  Building2,
  X,
  Sparkles,
  Crown,
  UserPlus,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { useState } from 'react';

const menuCategories = [
  {
    name: 'Main',
    items: [
      { name: 'Overview', href: '/admin', icon: LayoutDashboard },
    ]
  },
  {
    name: 'Operations',
    items: [
      { name: 'Bookings', href: '/admin/bookings', icon: CalendarDays },
      { name: 'Payments', href: '/admin/payments', icon: CreditCard },
      { name: 'Expenses', href: '/admin/expenses', icon: TrendingDown },
      { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
    ]
  },
  {
    name: 'Customer Management',
    items: [
      { name: 'Clients', href: '/admin/clients', icon: Users },
      { name: 'Team Expansion', href: '/admin/team', icon: UserPlus },
    ]
  },
  {
    name: 'Assets & Tools',
    items: [
      { name: 'Assets', href: '/admin/assets', icon: Building2 },
      { name: 'AI Concierge', href: '/admin/ai-tools', icon: Sparkles },
    ]
  },
  {
    name: 'Settings',
    items: [
      { name: 'Subscription', href: '/admin/settings/subscription', icon: Crown },
      { name: 'Settings', href: '/admin/settings', icon: Settings },
    ]
  }
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar = ({ isOpen, onClose }: AdminSidebarProps) => {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { t } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['Main', 'Operations']);

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories(prev => 
      prev.includes(categoryName) 
        ? prev.filter(name => name !== categoryName)
        : [...prev, categoryName]
    );
  };

  return (
    <aside className={clsx(
      "fixed inset-y-0 left-0 lg:static lg:block w-64 glass-panel h-screen flex flex-col overflow-hidden z-[100] transition-transform duration-300 lg:translate-x-0 border border-bnb-silver/10",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="p-8 flex items-center justify-between border-b border-bnb-silver/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/20">
            <span className="text-bnb-cream text-xl font-bold">A</span>
          </div>
          <div>
            <span className="text-bnb-cream font-bold text-xl tracking-tight">Hearth</span>
            <p className="text-[10px] uppercase tracking-widest font-bold text-bnb-accent">Terminal</p>
          </div>
        </Link>
        <button
          onClick={onClose}
          className="lg:hidden p-2 text-bnb-silver/60 hover:text-bnb-cream transition-colors rounded-xl hover:bg-white/5"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-4 overflow-y-auto custom-scrollbar">
        {menuCategories.map((category) => {
          const isExpanded = expandedCategories.includes(category.name);
          const hasActiveItem = category.items.some(item => pathname === item.href);
          
          return (
            <div key={category.name} className="mb-4">
              <button
                onClick={() => toggleCategory(category.name)}
                className={clsx(
                  'w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group',
                  hasActiveItem 
                    ? 'bg-bnb-accent/20 text-bnb-cream border border-bnb-accent/30' 
                    : 'text-bnb-silver/70 hover:bg-bnb-glass/20 hover:text-bnb-cream border border-transparent'
                )}
              >
                <span className="font-bold text-xs uppercase tracking-wider opacity-70">
                  {category.name}
                </span>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 transition-transform" />
                ) : (
                  <ChevronRight className="w-4 h-4 transition-transform" />
                )}
              </button>
              
              {isExpanded && (
                <div className="mt-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                  {category.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          if (window.innerWidth < 1024) onClose();
                        }}
                        className={clsx(
                          'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group ml-4',
                          isActive 
                            ? 'bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/30 border border-bnb-accent/50' 
                            : 'text-bnb-silver/60 hover:bg-bnb-glass/20 hover:text-bnb-cream border border-transparent'
                        )}
                      >
                        <item.icon className={clsx('w-4 h-4 transition-transform group-hover:scale-110', isActive ? 'text-bnb-cream' : 'text-bnb-silver/50')} />
                        <span className="text-sm">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-6 border-t border-bnb-silver/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-bnb-silver/60 hover:bg-bnb-error-500/10 hover:text-bnb-error-400 transition-all duration-300 border border-transparent hover:border-bnb-error-500/30"
        >
          <LogOut className="w-5 h-5" />
          {t('common.sign_out')}
        </button>
      </div>
    </aside>
  );
};
