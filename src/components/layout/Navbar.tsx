'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Bell, User, LogOut, ChevronDown, ShieldCheck, XCircle, Globe, Sparkles, MessageSquare } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { useSubscription } from '@/hooks/useSubscription';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { PlanBadge } from '../common/GatedFeature';

export const Navbar = () => {
  const pathname = usePathname();
  const { user, token, logout } = useAuth();
  const { subscription } = useSubscription();
  const { t, lang, changeLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/v1/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const unread = data.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error(err);
    }
  }, [token]);

  useEffect(() => {
    // Initial fetch - defer to avoid synchronous setState
    const timer = setTimeout(fetchUnreadCount, 0);
    return () => clearTimeout(timer);
  }, [fetchUnreadCount]);

  useEffect(() => {
    // Set up interval for periodic updates
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const navLinks = [
    { name: t('common.explore'), href: '/explore' },
    { name: t('common.stays'), href: '/rooms' },
    { name: 'Experiences', href: '/experiences' },
    { name: 'Services', href: '/services' },
    { name: 'Pricing', href: '/pricing' },
  ];

  return (
    <nav id="navigation" className={clsx(
      'fixed top-0 left-0 right-0 z-[100] transition-all duration-500 px-4 sm:px-8 lg:px-12',
      scrolled ? 'py-4' : 'py-8'
    )}>
      <div className={clsx(
        'glass-panel rounded-3xl px-8 h-20 flex items-center justify-between transition-all duration-500 w-full mx-auto',
        scrolled ? 'shadow-2xl border-white/10 scale-[0.98]' : 'border-white/5'
      )}>
        <Link href="/" className="flex items-center gap-4 group">
          <div className="w-10 h-10 bg-bnb-accent rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/20 group-hover:rotate-6 transition-transform">
            <span className="text-bnb-cream text-2xl font-bold italic">A</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-2xl tracking-tighter transition-colors duration-500 leading-none text-bnb-cream">
              AIRBnb
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {user.role === 'host' ? (
                      user.is_verified ? (
                        <>
                          <ShieldCheck className="w-2.5 h-2.5 text-green-400" />
                          <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-green-400/80">Verified Host</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-2.5 h-2.5 text-bnb-accent" />
                          <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-bnb-accent/80">Host Not Verified</span>
                        </>
                      )
                    ) : (
                      <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-bnb-silver/60">Guest Account</span>
                    )}
                  </div>
                  <PlanBadge planName={subscription?.Plan?.name} />
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <XCircle className="w-2.5 h-2.5 text-red-400" />
                  <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-red-400/80">Guest Access</span>
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={clsx(
                  'text-sm font-bold tracking-tight transition-all relative py-1 hover:text-bnb-accent group uppercase tracking-widest text-[11px]',
                  isActive ? 'text-bnb-accent' : 'text-bnb-silver/70'
                )}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Right Section - Notifications, User/Auth */}
        <div className="hidden md:flex items-center gap-6">
          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-4 h-4 bg-bnb-accent text-bnb-cream text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-bnb-dark">
                  {unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <NotificationDropdown 
                role={user ? (user.role as 'admin' | 'client') : 'public'} 
                onClose={() => {
                  setShowNotifications(false);
                  fetchUnreadCount();
                }} 
              />
            )}
          </div>

          {user ? (
            <div className="relative" ref={userDropdownRef}>
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-3 pl-4 border-l border-white/10 group"
              >
                <div className="text-right">
                  <p className="text-xs font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors truncate max-w-[100px]">{user.name || 'Guest User'}</p>
                  <p className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest">{subscription?.Plan?.name || 'Free'} Plan</p>
                </div>
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-bnb-accent/30 transition-all">
                  <User className="w-5 h-5 text-bnb-silver group-hover:text-bnb-accent" />
                </div>
              </button>

              {showUserDropdown && (
                <div className="absolute top-full right-0 mt-4 w-56 glass-panel rounded-2xl overflow-hidden border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <Link
                    href="/chat"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <MessageSquare className="w-4 h-4" /> Messages
                  </Link>
                  <Link
                    href="/my-bookings"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <ShieldCheck className="w-4 h-4" /> Trips
                  </Link>
                  <Link
                    href="/pricing"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-accent hover:bg-bnb-accent/5 transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <Sparkles className="w-4 h-4" /> Upgrade Plan
                  </Link>
                  <button 
                    onClick={() => { logout(); setShowUserDropdown(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all border-t border-white/5"
                  >
                    <LogOut className="w-4 h-4" /> {t('common.sign_out')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login">
              <button className="block w-full text-center py-3 bg-bnb-accent text-white rounded-xl font-medium px-8">
                {t('common.sign_in')}
              </button>
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-4">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-bnb-silver/60 hover:text-bnb-accent transition-colors"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-panel border-t border-white/10 mt-2 rounded-b-3xl animate-in slide-in-from-top-2 duration-300">
          <div className="px-6 py-4 space-y-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={clsx(
                    'block py-2 text-sm font-medium transition-colors',
                    isActive ? 'text-bnb-accent' : 'text-bnb-silver/70 hover:text-bnb-cream'
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};
