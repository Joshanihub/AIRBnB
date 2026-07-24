'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, Bell, User, LogOut, ChevronDown, ShieldCheck, XCircle, Globe, MessageSquare, Award, AlertTriangle, Umbrella, Search, Home, Calendar, Heart, Settings, Compass, Briefcase, Plus } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { useSubscription } from '@/hooks/useSubscription';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { PlanBadge } from '../common/GatedFeature';
import { DesktopSearchBar } from '../search/DesktopSearchBar';
import { motion, AnimatePresence } from 'framer-motion';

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
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    if (!token) return;
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const endpoint = API_URL
        ? `${API_URL.replace(/\/$/, '')}/notifications`
        : '/api/notifications';

      // Add a small timeout so a hung request doesn't hang the UI
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` },
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        // Don't treat non-OK as fatal — set unread to 0 and continue
        console.warn('Unread notifications fetch returned non-OK status', res.status);
        setUnreadCount(0);
        return;
      }

      const data = await res.json();
      if (Array.isArray(data)) {
        const unread = data.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      } else if (data && typeof data === 'object' && Array.isArray(data.data)) {
        const unread = data.data.filter((n: any) => !n.is_read).length;
        setUnreadCount(unread);
      } else {
        setUnreadCount(0);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn('Notifications fetch aborted due to timeout');
      } else {
        console.warn('Failed to fetch notifications:', err?.message || err);
      }
      setUnreadCount(0);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(fetchUnreadCount, 0);
    return () => clearTimeout(timer);
  }, [fetchUnreadCount]);

  useEffect(() => {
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

  // Close mobile menu on route change
  useEffect(() => {
    // Defer setState to avoid synchronous setState within effect
    const timeoutId = setTimeout(() => setIsOpen(false), 0);
    return () => clearTimeout(timeoutId);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/super-admin')) {
    return null;
  }

  const navLinks: Array<{ name: string; href: string; icon: typeof Compass; requiresAuth?: boolean }> = [
    { name: t('nav.stays'), href: '/rooms', icon: Home },
    { name: t('nav.experiences'), href: '/experiences', icon: Compass },
    { name: t('nav.services'), href: '/services', icon: Briefcase },
    { name: t('nav.host'), href: '/host/homes', icon: Plus },
    { name: t('nav.pricing'), href: '/pricing', icon: Award },
  ];

  const mobileMenuLinks: Array<{ name: string; href: string; icon: typeof Compass; requiresAuth?: boolean }> = [
    ...navLinks,
    { name: t('nav.my_bookings'), href: '/my-bookings', icon: Calendar, requiresAuth: true },
    { name: t('nav.saved'), href: '/saved', icon: Heart, requiresAuth: true },
    { name: t('nav.profile'), href: '/profile', icon: Settings, requiresAuth: true },
  ];

  // Page Scope Logic:
  // Render search bar on discovery routes, but on home ('/') only if scrolled.
  const isDiscoveryRoute = ['/explore', '/rooms', '/experiences', '/services'].includes(pathname) || pathname?.startsWith('/rooms/');
  const showDesktopSearchBar = isDiscoveryRoute || (pathname === '/' && scrolled);

  return (
    <>
      {/* Desktop Navbar */}
      <nav
        id="navigation"
        className={clsx(
          'fixed top-0 left-0 right-0 z-[100] transition-all duration-500 px-4 sm:px-8 lg:px-12 hidden md:block',
          scrolled ? 'py-4' : 'py-8'
        )}
      >
        <div className={clsx(
          'glass-panel rounded-3xl px-8 h-20 flex items-center justify-between transition-all duration-500 w-full mx-auto max-w-[1800px]',
          scrolled ? 'shadow-2xl border-white/10 scale-[0.98]' : 'border-white/5'
        )}>
          <Link href="/" className="flex items-center gap-4 group">
            <div className="w-10 h-10 bg-bnb-accent rounded-xl flex items-center justify-center shadow-lg shadow-bnb-accent/20 group-hover:rotate-6 transition-transform">
              <span className="text-bnb-cream text-2xl font-bold italic">A</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-2xl tracking-tighter transition-colors duration-500 leading-none text-bnb-cream">
                Hearth
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                {user ? (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {user.role === 'host' ? (
                        user.is_verified ? (
                          <>
                            <ShieldCheck className="w-2.5 h-2.5 text-success" />
                            <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-success/80">{t('nav.verified_host')}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-2.5 h-2.5 text-bnb-accent" />
                            <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-bnb-accent/80">{t('nav.host_not_verified')}</span>
                          </>
                        )
                      ) : (
                        <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-bnb-silver/60">{t('nav.guest_account')}</span>
                      )}
                    </div>
                    <PlanBadge planName={subscription?.Plan?.name} />
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <XCircle className="w-2.5 h-2.5 text-error" />
                    <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-error/80">{t('nav.guest_account')}</span>
                  </div>
                )}
              </div>
            </div>
          </Link>

          {/* Middle Section - Nav Links & Search Bar */}
          <div className="flex-1 flex items-center justify-center gap-4 lg:gap-8 px-4">
            <div className={clsx(
              "items-center gap-4 xl:gap-10 animate-in fade-in duration-300",
              showDesktopSearchBar ? "hidden xl:flex" : "hidden md:flex" 
            )}>
              {navLinks.filter(link => !link.requiresAuth || user).map((link) => {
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

            {showDesktopSearchBar && (
              <>
                <div className="hidden lg:block w-full max-w-xl xl:max-w-2xl animate-in fade-in zoom-in duration-300">
                  <DesktopSearchBar />
                </div>
                {/* Intentional simplification for md breakpoint (768px - 1023px) */}
                {/* Rather than building a mid-size inline modal, we provide a direct link to the search page */}
                <div className="hidden md:flex lg:hidden items-center animate-in fade-in zoom-in duration-300">
                  <Link 
                    href="/rooms"
                    className="flex items-center gap-2 px-4 py-2 bg-surface-primary border border-border-default rounded-full text-sm font-medium text-text-primary hover:border-brand-primary hover:text-brand-primary transition-all shadow-sm"
                  >
                    <Search className="w-4 h-4" />
                    <span>{t('nav.search_stays')}</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Right Section - Notifications, User/Auth */}
          <div className="flex items-center gap-6 shrink-0">
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors relative touch-target-center"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-bnb-accent text-bnb-cream text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-bnb-dark">
                    {unreadCount}
                  </span>
                )}
              </button>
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
                    {user.profile_picture_url ? (
                      <Image
                        src={user.profile_picture_url}
                        alt={user.name || 'Profile'}
                        width={40}
                        height={40}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <User className="w-5 h-5 text-bnb-silver group-hover:text-bnb-accent" />
                    )}
                  </div>
                </button>
              </div>
            ) : (
              <Link href="/auth">
                <Button variant="primary" size="sm">
                  {t('common.sign_in')}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Desktop Dropdowns */}
        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed top-32 right-8 z-[200]"
            >
              <NotificationDropdown
                role={user ? (user.role as 'admin' | 'client') : 'public'}
                onClose={() => {
                  setShowNotifications(false);
                  fetchUnreadCount();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showUserDropdown && user && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="fixed top-32 right-8 z-[200] w-56 glass-panel rounded-2xl overflow-hidden border-white/10 shadow-2xl"
            >
              <div className="p-4 border-b border-white/5">
                <p className="font-bold text-bnb-cream">{user.name}</p>
                <p className="text-xs text-bnb-silver/60">{user.email}</p>
              </div>

              <Link
                href="/profile"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <User className="w-4 h-4" /> My Profile
              </Link>
              <Link
                href="/chat"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <MessageSquare className="w-4 h-4" /> Messages
              </Link>
              <Link
                href="/my-bookings"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <Calendar className="w-4 h-4" /> Trips
              </Link>
              <Link
                href="/saved"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-bnb-silver hover:bg-white/5 hover:text-bnb-cream transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <Heart className="w-4 h-4" /> Saved
              </Link>
              <div className="border-t border-white/5 my-1" />
              <Link
                href="/aircover"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-info hover:bg-info/10 transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <Umbrella className="w-4 h-4" /> AirCover
              </Link>
              <Link
                href="/support/emergency"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-error hover:bg-error/10 transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <AlertTriangle className="w-4 h-4" /> Emergency
              </Link>
              <div className="border-t border-white/5 my-1" />
              <Link
                href="/pricing"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-bnb-accent hover:bg-bnb-accent/5 transition-all"
                onClick={() => setShowUserDropdown(false)}
              >
                <Award className="w-4 h-4" /> Upgrade Plan
              </Link>
              <button
                onClick={() => { logout(); setShowUserDropdown(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-error hover:bg-error/10 transition-all border-t border-white/5"
              >
                <LogOut className="w-4 h-4" /> {t('common.sign_out')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile Header */}
      <header className="mobile-header md:hidden">
        <div className="mobile-header-content">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-bnb-accent rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-bnb-cream text-xl font-bold italic">A</span>
            </div>
            <span className="font-bold text-xl tracking-tighter text-bnb-cream">Hearth</span>
          </Link>

          <div className="flex items-center gap-2">
            {/* Quick Search Button */}
            <Link href="/explore">
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="touch-target-center w-10 h-10 rounded-full bg-bnb-glass/30 border border-bnb-silver/20"
                aria-label="Search"
              >
                <Search className="w-5 h-5 text-bnb-cream" />
              </motion.button>
            </Link>

            {/* Notifications */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="touch-target-center w-10 h-10 rounded-full bg-bnb-glass/30 border border-bnb-silver/20 relative"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-bnb-cream" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-bnb-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </motion.button>

            {/* Menu Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="touch-target-center w-10 h-10 rounded-full bg-bnb-glass/30 border border-bnb-silver/20"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 text-bnb-cream" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="mobile-drawer-overlay open"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="mobile-drawer open"
            >
              <div className="flex flex-col h-full">
                {/* Drawer Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <span className="font-bold text-lg text-bnb-cream">{t('nav.menu')}</span>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(false)}
                    className="touch-target-center w-10 h-10 rounded-full bg-bnb-glass/30"
                  >
                    <X className="w-5 h-5 text-bnb-cream" />
                  </motion.button>
                </div>

                {/* User Info (if logged in) */}
                {user && (
                  <div className="p-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-bnb-accent/20 flex items-center justify-center border border-bnb-accent/30">
                        {user.profile_picture_url ? (
                          <Image
                            src={user.profile_picture_url}
                            alt={user.name || 'Profile'}
                            width={48}
                            height={48}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <User className="w-6 h-6 text-bnb-accent" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-bnb-cream">{user.name}</p>
                        <p className="text-xs text-bnb-silver/60">{user.email}</p>
                        {subscription?.Plan && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-bnb-accent/20 text-bnb-accent text-[10px] font-bold rounded-full uppercase">
                            {subscription.Plan.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Links */}
                <nav className="flex-1 overflow-y-auto py-2">
                  {mobileMenuLinks.map((link, index) => {
                    const Icon = link.icon;
                    if (link.requiresAuth && !user) return null;
                    const isActive = pathname === link.href;

                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setIsOpen(false)}
                          className={clsx(
                            'flex items-center gap-4 px-4 py-4 text-base font-medium transition-all',
                            isActive
                              ? 'text-bnb-accent bg-bnb-accent/10 border-r-4 border-bnb-accent'
                              : 'text-bnb-silver hover:text-bnb-cream hover:bg-white/5'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          {link.name}
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Bottom Actions */}
                <div className="p-4 border-t border-white/10 space-y-3">
                  {user ? (
                    <>
                      <Link
                        href="/pricing"
                        onClick={() => setIsOpen(false)}
                        className="block w-full py-3 text-center bg-bnb-accent text-white font-bold rounded-xl"
                      >
                        <Award className="w-4 h-4 inline mr-2" />
                        {t('nav.upgrade_plan')}
                      </Link>
                      <button
                        onClick={() => { logout(); setIsOpen(false); }}
                        className="w-full py-3 text-center text-error font-medium border border-red-400/30 rounded-xl hover:bg-error/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4 inline mr-2" />
                        {t('nav.sign_out')}
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/auth"
                      onClick={() => setIsOpen(false)}
                      className="block w-full py-3 text-center bg-bnb-accent text-white font-bold rounded-xl"
                    >
                      {t('common.sign_in')}
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Notifications Bottom Sheet */}
      <AnimatePresence>
        {showNotifications && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="fixed inset-0 bg-black/60 z-[200] md:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="mobile-bottom-sheet open md:hidden"
            >
              <div className="mobile-sheet-handle" />
              <div className="p-4 border-b border-white/10">
                <h3 className="font-bold text-lg text-bnb-cream">{t('alerts.notifications')}</h3>
              </div>
              <div className="mobile-sheet-content p-4">
                <NotificationDropdown
                  role={user ? (user.role as 'admin' | 'client') : 'public'}
                  onClose={() => {
                    setShowNotifications(false);
                    fetchUnreadCount();
                  }}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
