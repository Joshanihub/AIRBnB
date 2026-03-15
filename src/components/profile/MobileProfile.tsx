'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Settings, Calendar, Heart, MessageSquare, CreditCard, 
  Shield, LogOut, ChevronRight, Bell, MapPin, Star, Award,
  Camera, Edit3, Crown, Check, ArrowUpRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';

interface ProfileMenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  href?: string;
  onClick?: () => void;
  badge?: string | number;
  highlight?: boolean;
  divider?: boolean;
}

export function MobileProfile() {
  const { user, token, logout } = useAuth();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  if (!user) {
    return <MobileLoginPrompt />;
  }

  const menuItems: ProfileMenuItem[] = [
    { id: 'trips', label: 'My Trips', icon: Calendar, href: '/my-bookings', badge: 3 },
    { id: 'saved', label: 'Saved', icon: Heart, href: '/saved' },
    { id: 'messages', label: 'Messages', icon: MessageSquare, href: '/chat', badge: 5 },
    { id: 'reviews', label: 'Reviews', icon: Star, href: '/profile/reviews' },
    { id: 'achievements', label: 'Achievements', icon: Award, href: '/profile/achievements', divider: true },
    
    { id: 'payments', label: 'Payments', icon: CreditCard, href: '/profile/payments' },
    { id: 'notifications', label: 'Notifications', icon: Bell, href: '/profile/notifications' },
    { id: 'security', label: 'Security', icon: Shield, href: '/profile/security' },
    { id: 'settings', label: 'Settings', icon: Settings, href: '/profile/settings', divider: true },
    
    { id: 'host', label: 'Switch to Hosting', icon: Crown, href: '/host', highlight: true },
  ];

  return (
    <div className="md:hidden bg-bnb-dark min-h-screen pb-24">
      {/* Profile Header */}
      <div className="p-6 bg-gradient-to-b from-bnb-glass/30 to-transparent">
        <div className="flex items-center gap-4">
          <div className="relative">
            {user.profile_picture_url ? (
              <Image
                src={user.profile_picture_url}
                alt={user.name || 'Profile'}
                width={80}
                height={80}
                className="w-20 h-20 rounded-2xl object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-bnb-accent/20 flex items-center justify-center">
                <User className="w-10 h-10 text-bnb-accent" />
              </div>
            )}
            <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-bnb-accent flex items-center justify-center">
              <Camera className="w-4 h-4 text-white" />
            </button>
          </div>
          
          <div className="flex-1">
            <h1 className="text-xl font-bold text-bnb-cream">{user.name || 'Guest User'}</h1>
            <p className="text-sm text-bnb-silver/60">{user.email}</p>
            {user.role === 'host' && user.is_verified && (
              <div className="flex items-center gap-1 mt-1">
                <Check className="w-3 h-3 text-green-400" />
                <span className="text-xs text-green-400 font-medium">Verified Host</span>
              </div>
            )}
          </div>
          
          <Link href="/profile/edit">
            <div className="w-10 h-10 rounded-full bg-bnb-glass/30 flex items-center justify-center">
              <Edit3 className="w-5 h-5 text-bnb-silver/60" />
            </div>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="flex justify-around mt-6 py-4 rounded-2xl bg-bnb-glass/20 border border-bnb-silver/10">
          {[
            { label: 'Trips', value: 12 },
            { label: 'Reviews', value: 8 },
            { label: 'Saved', value: 24 },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-xl font-bold text-bnb-cream">{stat.value}</p>
              <p className="text-xs text-bnb-silver/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Upgrade Banner */}
      {user.role === 'client' && (
        <div className="px-6 mb-4">
          <Link href="/pricing">
            <motion.div
              whileTap={{ scale: 0.98 }}
              className="p-4 rounded-2xl bg-gradient-to-r from-bnb-accent/20 to-bnb-accent/5 border border-bnb-accent/20"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-bnb-accent/20 flex items-center justify-center">
                  <Crown className="w-6 h-6 text-bnb-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-bnb-cream">Upgrade to Premium</p>
                  <p className="text-xs text-bnb-silver/60">Unlock exclusive benefits and savings</p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-bnb-accent" />
              </div>
            </motion.div>
          </Link>
        </div>
      )}

      {/* Menu Items */}
      <div className="px-6">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <div key={item.id}>
              {item.divider && <div className="h-4" />}
              {item.href ? (
                <Link href={item.href}>
                  <MenuItem item={item} />
                </Link>
              ) : (
                <button onClick={item.onClick} className="w-full text-left">
                  <MenuItem item={item} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Logout Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => logout()}
          className="w-full mt-6 py-4 rounded-xl border border-red-500/20 text-red-400 font-medium"
        >
          <div className="flex items-center justify-center gap-2">
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </div>
        </motion.button>
      </div>
    </div>
  );
}

function MenuItem({ item }: { item: ProfileMenuItem }) {
  const Icon = item.icon;
  
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className={clsx(
        'flex items-center justify-between p-4 rounded-xl transition-colors',
        item.highlight
          ? 'bg-bnb-accent/10 border border-bnb-accent/20'
          : 'bg-bnb-glass/10 hover:bg-bnb-glass/20'
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className={clsx(
          'w-5 h-5',
          item.highlight ? 'text-bnb-accent' : 'text-bnb-silver/60'
        )} />
        <span className={clsx(
          'text-sm font-medium',
          item.highlight ? 'text-bnb-accent' : 'text-bnb-cream'
        )}>
          {item.label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {item.badge && (
          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-bnb-accent text-white">
            {item.badge}
          </span>
        )}
        <ChevronRight className="w-5 h-5 text-bnb-silver/40" />
      </div>
    </motion.div>
  );
}

function MobileLoginPrompt() {
  return (
    <div className="md:hidden min-h-screen bg-bnb-dark flex flex-col items-center justify-center p-6">
      <div className="w-24 h-24 rounded-3xl bg-bnb-accent/20 flex items-center justify-center mb-6">
        <User className="w-12 h-12 text-bnb-accent" />
      </div>
      <h1 className="text-2xl font-bold text-bnb-cream mb-2">Sign in to your account</h1>
      <p className="text-center text-bnb-silver/60 mb-8">
        Access your trips, saved items, and account settings
      </p>
      <Link href="/login" className="w-full">
        <motion.button
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 bg-bnb-accent text-white font-bold rounded-xl"
        >
          Sign In
        </motion.button>
      </Link>
      <Link href="/register" className="w-full mt-3">
        <motion.button
          whileTap={{ scale: 0.98 }}
          className="w-full py-4 bg-bnb-glass/20 text-bnb-cream font-bold rounded-xl border border-bnb-silver/20"
        >
          Create Account
        </motion.button>
      </Link>
    </div>
  );
}

// Mobile Dashboard for Hosts
export function MobileHostDashboard() {
  const { user } = useAuth();

  if (!user || user.role !== 'host') {
    return null;
  }

  const stats = [
    { label: 'Listings', value: 5, change: '+1' },
    { label: 'Bookings', value: 23, change: '+5' },
    { label: 'Revenue', value: '$2,450', change: '+$340' },
    { label: 'Rating', value: '4.9', change: '+0.1' },
  ];

  return (
    <div className="md:hidden bg-bnb-dark min-h-screen pb-24">
      {/* Header */}
      <div className="p-6">
        <h1 className="text-2xl font-bold text-bnb-cream mb-1">Welcome back, {user.name?.split(' ')[0]}</h1>
        <p className="text-sm text-bnb-silver/60 mb-8">Here&apos;s how your listings are performing</p>
      </div>

      {/* Stats Grid */}
      <div className="px-6 grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="p-4 rounded-xl bg-bnb-glass/20 border border-bnb-silver/10">
            <p className="text-xs text-bnb-silver/60 mb-1">{stat.label}</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-bold text-bnb-cream">{stat.value}</p>
              <span className="text-xs text-green-400 font-medium">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="px-6 mt-6">
        <h2 className="text-sm font-bold text-bnb-cream mb-3 uppercase tracking-wider">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Add Listing', icon: '+', href: '/host/listings/create' },
            { label: 'View Bookings', icon: '📅', href: '/host/bookings' },
            { label: 'Messages', icon: '💬', href: '/chat' },
            { label: 'Earnings', icon: '💰', href: '/host/earnings' },
          ].map((action) => (
            <Link key={action.label} href={action.href}>
              <motion.div
                whileTap={{ scale: 0.96 }}
                className="p-4 rounded-xl bg-bnb-glass/10 border border-bnb-silver/10 flex flex-col items-center gap-2"
              >
                <span className="text-2xl">{action.icon}</span>
                <span className="text-xs font-medium text-bnb-cream">{action.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="px-6 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-bnb-cream uppercase tracking-wider">Recent Bookings</h2>
          <Link href="/host/bookings" className="text-xs text-bnb-accent">View All</Link>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-xl bg-bnb-glass/10 border border-bnb-silver/10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-bnb-glass/30 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-bnb-silver/40" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-bnb-cream">John Doe</p>
                <p className="text-xs text-bnb-silver/60">Feb 25 - 28, 2026</p>
              </div>
              <span className="px-2 py-1 text-xs font-bold rounded-full bg-green-500/20 text-green-400">Confirmed</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}