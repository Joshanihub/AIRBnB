'use client';

import Link from 'next/link';
import { Activity, Shield, CreditCard, FileText, ArrowUpRight, Settings, Users, Home } from 'lucide-react';

const cards = [
  {
    title: 'System Health',
    href: '/super-admin/health',
    description: 'Live runtime, uptime, and operational metrics.',
    icon: Activity,
    color: 'purple',
  },
  {
    title: 'Audit Logs',
    href: '/super-admin/audit-logs',
    description: 'Trace privileged actions, overrides, and security events.',
    icon: Shield,
    color: 'blue',
  },
  {
    title: 'Payments',
    href: '/super-admin/payments',
    description: 'Review failed, pending, and completed transactions.',
    icon: CreditCard,
    color: 'green',
  },
  {
    title: 'Subscriptions',
    href: '/super-admin/subscriptions',
    description: 'Review and manage plan inventory and billing settings.',
    icon: FileText,
    color: 'accent',
  },
  {
    title: 'Host Management',
    href: '/super-admin/hosts',
    description: 'Approve, reject, and suspend host accounts.',
    icon: Home,
    color: 'orange',
  },
  {
    title: 'User Management',
    href: '/super-admin/users',
    description: 'View, verify, and manage all platform users.',
    icon: Users,
    color: 'default',
  },
];

const colorMap: Record<string, string> = {
  purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20 group-hover:border-purple-500/40',
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20 group-hover:border-blue-500/40',
  green: 'bg-green-500/10 text-green-400 border-green-500/20 group-hover:border-green-500/40',
  accent: 'bg-bnb-accent/10 text-bnb-accent border-bnb-accent/20 group-hover:border-bnb-accent/40',
  orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20 group-hover:border-orange-500/40',
  default: 'bg-bnb-silver/10 text-bnb-silver border-bnb-silver/20 group-hover:border-bnb-silver/40',
};

export default function SuperAdminSettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-bnb-cream">Super Admin Settings</h1>
        <p className="text-bnb-silver/60 mt-1 text-sm">Operational control center for platform governance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const c = colorMap[card.color];
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group glass-panel rounded-2xl border border-bnb-silver/10 hover:border-bnb-accent/20 p-6 transition-all duration-300 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${c}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-bnb-silver/30 group-hover:text-bnb-accent transition-colors" />
              </div>
              <div>
                <h3 className="text-base font-bold text-bnb-cream mb-1">{card.title}</h3>
                <p className="text-sm text-bnb-silver/60 leading-relaxed">{card.description}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Platform Config Notice */}
      <div className="glass-panel rounded-2xl border border-bnb-silver/10 p-6">
        <div className="flex items-center gap-3 mb-3">
          <Settings className="w-4 h-4 text-bnb-accent" />
          <h2 className="text-sm font-bold text-bnb-cream uppercase tracking-widest">Platform Configuration</h2>
        </div>
        <p className="text-sm text-bnb-silver/60 mb-4">
          Advanced platform settings such as rate limits, feature flags, and environment configurations
          are managed via the backend configuration files and environment variables.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: 'Environment', value: process.env.NODE_ENV || 'development' },
            { label: 'API Version', value: 'v1' },
            { label: 'Auth Mode', value: 'JWT + Refresh Token' },
            { label: 'Payment Gateway', value: 'Stripe + M-Pesa' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-bnb-silver/5 border border-bnb-silver/10">
              <span className="text-xs text-bnb-silver/50 uppercase tracking-wider">{label}</span>
              <span className="text-xs font-semibold text-bnb-cream font-mono">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
