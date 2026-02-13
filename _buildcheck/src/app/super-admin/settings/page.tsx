'use client';

import Link from 'next/link';

const cards = [
  { title: 'System Health', href: '/super-admin/health', description: 'Live runtime and operational metrics.' },
  { title: 'Audit Logs', href: '/super-admin/audit-logs', description: 'Trace privileged actions and overrides.' },
  { title: 'Payments', href: '/super-admin/payments', description: 'Review failed and pending transactions.' },
  { title: 'Subscriptions', href: '/super-admin/subscriptions', description: 'Review plan inventory and billing settings.' },
];

export default function SuperAdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Super Admin Settings</h1>
        <p className="text-gray-400 mt-2">Operational control center for platform governance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="block rounded-lg border border-gray-700 bg-gray-800 p-5 hover:border-gray-500 transition-colors"
          >
            <h3 className="text-lg text-white font-semibold">{card.title}</h3>
            <p className="text-sm text-gray-400 mt-1">{card.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
