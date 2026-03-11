'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Home, Search, Heart, User, MessageSquare, Calendar, Plus, MapPin, Compass, Briefcase } from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface NavItem {
  id: string;
  name: string;
  icon: typeof Home;
  href: string;
  requiresAuth?: boolean;
  hostOnly?: boolean;
}

const navItems: NavItem[] = [
  { id: 'explore', name: 'Explore', icon: Compass, href: '/explore' },
  { id: 'search', name: 'Search', icon: Search, href: '/rooms' },
  { id: 'stays', name: 'Stays', icon: Home, href: '/rooms' },
  { id: 'bookings', name: 'Trips', icon: Calendar, href: '/my-bookings', requiresAuth: true },
  { id: 'messages', name: 'Inbox', icon: MessageSquare, href: '/chat', requiresAuth: true },
];

const hostNavItem: NavItem = {
  id: 'host',
  name: 'Host',
  icon: Plus,
  href: '/host/listings',
  hostOnly: true,
};

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user, token } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Don't hide if at the top
      if (currentScrollY < 50) {
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }
      
      // Determine scroll direction
      if (currentScrollY > lastScrollY + 10) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY - 10) {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Don't render on admin pages
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/super-admin')) {
    return null;
  }

  // Filter nav items based on auth status
  const visibleNavItems = navItems.filter(item => {
    if (item.requiresAuth && !token) return false;
    if (item.hostOnly && !user?.role || user?.role === 'client') return false;
    return true;
  });

  // Add host item if user is any admin-level user (host, admin, super_admin)
  if (user && user.role !== 'client') {
    visibleNavItems.splice(-1, 0, hostNavItem);
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.nav
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="mobile-bottom-nav md:hidden"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="mobile-bottom-nav-content">
            {visibleNavItems.map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={clsx(
                    'mobile-nav-item',
                    isActive && 'active'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className="flex flex-col items-center justify-center"
                  >
                    {/* Notification badge for messages */}
                    {item.id === 'messages' && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-bnb-accent rounded-full" />
                    )}
                    
                    <Icon className={clsx(
                      'w-6 h-6 transition-colors duration-200',
                      isActive ? 'text-bnb-accent' : 'text-bnb-silver/60'
                    )} />
                    
                    <span className={clsx(
                      'text-[10px] font-semibold mt-1 transition-colors duration-200',
                      isActive ? 'text-bnb-accent' : 'text-bnb-silver/60'
                    )}>
                      {item.name}
                    </span>
                    
                    {/* Active indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute -bottom-1 w-8 h-1 bg-bnb-accent rounded-t-full"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.div>
                </Link>
              );
            })}
            
            {/* Profile/Sign In */}
            <Link
              href={token ? '/profile' : '/login'}
              className={clsx(
                'mobile-nav-item',
                pathname === '/profile' && 'active'
              )}
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                className="flex flex-col items-center justify-center"
              >
                {user?.profile_picture_url ? (
                  <Image
                    src={user.profile_picture_url}
                    alt={user.name || 'Profile'}
                    width={24}
                    height={24}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <User className={clsx(
                    'w-6 h-6 transition-colors duration-200',
                    pathname === '/profile' ? 'text-bnb-accent' : 'text-bnb-silver/60'
                  )} />
                )}
                <span className={clsx(
                  'text-[10px] font-semibold mt-1 transition-colors duration-200',
                  pathname === '/profile' ? 'text-bnb-accent' : 'text-bnb-silver/60'
                )}>
                  {token ? 'Profile' : 'Sign in'}
                </span>
              </motion.div>
            </Link>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

// Mobile Floating Action Button for quick actions
export function MobileFAB() {
  const pathname = usePathname();
  const { user } = useAuth();
  
  // Only show on certain pages for admin-level users
  if (!user || user.role === 'client') return null;
  if (!pathname?.startsWith('/host') && !pathname?.startsWith('/admin')) return null;
  
  return (
    <Link href="/host/listings/create">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="mobile-fab-extended"
        aria-label="Create new listing"
      >
        <Plus className="w-5 h-5" />
        <span>Add Listing</span>
      </motion.button>
    </Link>
  );
}