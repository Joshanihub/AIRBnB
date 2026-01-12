'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  CalendarDays, 
  CreditCard, 
  TrendingDown, 
  BarChart3, 
  Star, 
  Settings,
  LogOut
} from 'lucide-react';
import { clsx } from 'clsx';

const menuItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Bookings', href: '/admin/bookings', icon: CalendarDays },
  { name: 'Payments', href: '/admin/payments', icon: CreditCard },
  { name: 'Expenses', href: '/admin/expenses', icon: TrendingDown },
  { name: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { name: 'Reviews', href: '/admin/reviews', icon: Star },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export const AdminSidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-72 glass-dark m-4 rounded-3xl h-[calc(100vh-2rem)] sticky top-4 flex flex-col overflow-hidden">
      <div className="p-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20">
            <span className="text-primary text-xl font-bold">A</span>
          </div>
          <div>
            <span className="text-primary font-bold text-xl tracking-tight">AIRBnb</span>
            <p className="text-[10px] uppercase tracking-widest font-bold text-accent">Management</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 group',
                isActive 
                  ? 'bg-accent text-primary shadow-lg shadow-accent/20' 
                  : 'text-secondary hover:bg-white/5 hover:text-primary'
              )}
            >
              <item.icon className={clsx('w-5 h-5 transition-transform group-hover:scale-110', isActive ? 'text-primary' : 'text-secondary/60')} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-white/5">
        <button className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-sm font-medium text-secondary hover:bg-red-500/10 hover:text-red-400 transition-all duration-300">
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};
