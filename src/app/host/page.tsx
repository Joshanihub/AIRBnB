'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { Home, TrendingUp, Calendar, DollarSign, Users, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function HostDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const navigationItems = [
    {
      title: 'Your Homes',
      description: 'Manage your properties and listings',
      icon: Home,
      href: '/host/properties',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Bookings',
      description: 'View and manage incoming reservations',
      icon: Calendar,
      href: '/host/bookings',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Earnings & Payouts',
      description: 'Track revenue and payment history',
      icon: DollarSign,
      href: '/host/earnings',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Co-Host Management',
      description: 'Invite and manage co-hosts',
      icon: Users,
      href: '/host/co-hosts',
      color: 'from-orange-500 to-orange-600'
    },
    {
      title: 'Performance Analytics',
      description: 'View your property statistics',
      icon: TrendingUp,
      href: '/host/analytics',
      color: 'from-pink-500 to-pink-600'
    },
    {
      title: 'Hosting Resources',
      description: 'Tips, guides, and best practices',
      icon: HelpCircle,
      href: '/host/resources',
      color: 'from-indigo-500 to-indigo-600'
    }
  ];

  return (
    <div className="space-y-8 mt-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-bnb-cream">
          Welcome back, {user?.name || 'Host'}! 👋
        </h1>
        <p className="text-bnb-silver text-lg">
          Manage your properties and grow your hosting business
        </p>
      </div>

      {/* Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className="group relative overflow-hidden rounded-3xl p-6 text-left transition-all duration-300 hover:scale-105"
            >
              {/* Background gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
              />

              {/* Glass effect */}
              <div className="absolute inset-0 glass-panel opacity-50 group-hover:opacity-70 transition-opacity duration-300" />

              {/* Content */}
              <div className="relative z-10 space-y-4">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                  <Icon size={24} className="text-white" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-bnb-silver/70 text-sm mt-1">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-2 text-bnb-accent text-sm font-semibold">
                  Open <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
        <StatCard label="Active Listings" value="—" />
        <StatCard label="Total Bookings" value="—" />
        <StatCard label="This Month's Revenue" value="—" />
        <StatCard label="Cancellation Rate" value="—" />
      </div>

      {/* Helpful Resources */}
      <div className="mt-12 p-8 rounded-3xl glass-panel border border-bnb-accent/20 bg-bnb-accent/[0.02]">
        <h2 className="text-2xl font-bold text-bnb-cream mb-4">Getting Started</h2>
        <div className="space-y-3 text-bnb-silver/80">
          <p>• Complete your host profile to increase visibility</p>
          <p>• Set up your calendar and availability</p>
          <p>• Add photos and descriptions to your listings</p>
          <p>• Review and respond to guest inquiries promptly</p>
          <p>• Check the Hosting Resources section for best practices</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl glass-panel p-4 text-center">
      <p className="text-bnb-silver/70 text-sm mb-2">{label}</p>
      <p className="text-2xl font-bold text-bnb-cream">{value}</p>
    </div>
  );
}
