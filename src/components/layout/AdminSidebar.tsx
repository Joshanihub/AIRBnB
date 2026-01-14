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
  Building2
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';

const menuItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Bookings', href: '/admin/bookings', icon: CalendarDays },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'Expenses', href: '/admin/expenses', icon: TrendingDown },
  { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { name: 'Clients', href: '/admin/clients', icon: Users },
  { name: 'Assets', href: '/admin/assets', icon: Building2 },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export const AdminSidebar = () => {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="w-64 glass-sidebar h-screen sticky top-0 flex flex-col overflow-hidden z-50">
      <div className="p-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bnb-accent rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/20">
            <span className="text-bnb-cream text-xl font-bold">A</span>
          </div>
          <div>
            <span className="text-bnb-cream font-bold text-xl tracking-tight">AIRBnb</span>
            <p className="text-[10px] uppercase tracking-widest font-bold text-bnb-accent">Admin</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1 py-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group',
                isActive 
                  ? 'bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/30' 
                  : 'text-bnb-silver hover:bg-white/5 hover:text-bnb-cream'
              )}
            >
              <item.icon className={clsx('w-5 h-5 transition-transform group-hover:scale-110', isActive ? 'text-bnb-cream' : 'text-bnb-silver/60')} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-white/5">
        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-bnb-silver hover:bg-red-500/10 hover:text-red-400 transition-all duration-300"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};
