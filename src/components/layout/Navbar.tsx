'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Bell, User, LogOut, ChevronDown, ShieldCheck, XCircle, Globe } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { NotificationDropdown } from '../common/NotificationDropdown';

export const Navbar = () => {
  const pathname = usePathname();
  const { user, token, logout } = useAuth();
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
    fetchUnreadCount();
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

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const isHome = pathname === '/';

  const navLinks = [
    { name: t('common.stays'), href: '/rooms' },
    { name: 'Reviews', href: '/reviews' },
  ];

  return (
    <nav className={clsx(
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
            <span className={clsx(
              "font-bold text-2xl tracking-tighter transition-colors duration-500 leading-none",
              isHome ? "text-bnb-accent" : "text-bnb-cream"
            )}>
              AIRBnb
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              {user ? (
                <>
                  <ShieldCheck className="w-2.5 h-2.5 text-green-400" />
                  <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-green-400/80">Access Verified</span>
                </>
              ) : (
                <>
                  <XCircle className="w-2.5 h-2.5 text-red-400" />
                  <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-red-400/80">Access Not Verified</span>
                </>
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
                <span className={clsx(
                  'absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 bg-bnb-accent rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(235,94,40,0.5)]',
                  isActive ? 'w-4' : 'w-0 group-hover:w-2'
                )} />
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-6">
          {/* Language Switcher */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
            <Globe className="w-3.5 h-3.5 text-bnb-silver/40" />
            <select
              value={lang}
              onChange={(e) => changeLanguage(e.target.value)}
              className="bg-transparent text-[10px] font-bold uppercase tracking-widest text-bnb-silver outline-none cursor-pointer"
            >
              <option value="en" className="bg-bnb-dark">EN</option>
              <option value="es" className="bg-bnb-dark">ES</option>
            </select>
          </div>

          <div className="relative" ref={notificationRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-4 h-4 bg-bnb-accent text-bnb-cream text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-bnb-dark shadow-lg shadow-bnb-accent/40">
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
                  <p className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest">{user.role || 'guest'} • Signed In</p>
                </div>
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-bnb-accent/30 transition-all">
                  <User className="w-5 h-5 text-bnb-silver group-hover:text-bnb-accent" />
                </div>
                <ChevronDown className={clsx("w-4 h-4 text-bnb-silver/40 transition-transform duration-300", showUserDropdown && "rotate-180")} />
              </button>

              {showUserDropdown && (
                <div className="absolute top-full right-0 mt-4 w-56 glass-panel rounded-2xl overflow-hidden border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                    <p className="text-xs font-bold text-bnb-cream truncate">{user.email || user.phone}</p>
                  </div>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <Link
                    href="/my-bookings"
                    className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <ShieldCheck className="w-4 h-4" /> {t('common.bookings')}
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-3 px-4 py-3 text-xs font-bold text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                      onClick={() => setShowUserDropdown(false)}
                    >
                      <ShieldCheck className="w-4 h-4" /> Management Console
                    </Link>
                  )}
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
              <Button variant="secondary" size="md" className="btn-glass px-8 text-xs">
                {t('common.sign_in')}
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-bnb-cream" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-4">
          <div className="glass-panel rounded-[32px] p-8 space-y-6 animate-in slide-in-from-top-4 duration-300 shadow-2xl border-white/10">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.href} 
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={clsx(
                    "block text-2xl font-bold transition-all",
                    isActive ? "text-bnb-accent translate-x-2" : "text-bnb-cream hover:text-bnb-accent"
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="pt-8 border-t border-white/5">
              {user ? (
                <button 
                  onClick={() => { logout(); setIsOpen(false); }}
                  className="btn-primary w-full py-5 text-lg bg-red-500/10 text-red-400 border-red-500/20"
                >
                  {t('common.sign_out')}
                </button>
              ) : (
                <Link href="/login" onClick={() => setIsOpen(false)}>
                  <Button className="btn-primary w-full py-5 text-lg">{t('common.sign_in')}</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
