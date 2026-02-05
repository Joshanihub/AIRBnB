'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';

const SUPPORT_CATEGORIES = [
  { id: 'safety', title: 'Safety & Security', icon: '🛡️', description: 'Report urgent safety concerns or incidents.' },
  { id: 'booking', title: 'Cancellations & Refunds', icon: '💰', description: 'Manage your reservations and refund status.' },
  { id: 'hosting', title: 'Hosting Support', icon: '🏠', description: 'Tools and advice for managing your listings.' },
  { id: 'tech', title: 'Account & Technical', icon: '⚙️', description: 'Troubleshoot login or app functionality issues.' },
];

export default function SupportCenter() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Hero Section */}
      <section className="text-center mb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-brand-dark mb-6"
        >
          How can we help you?
        </motion.h1>
        <div className="max-w-2xl mx-auto relative">
          <input
            type="text"
            placeholder="Search articles, safety guides, and policies..."
            className="w-full p-5 pl-14 text-lg border border-surface-border rounded-full shadow-premium focus:ring-2 focus:ring-brand-primary outline-none transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
        </div>
      </section>

      {/* Trust Banner (AirCover equivalent) */}
      <div className="bg-brand-light rounded-bnb p-8 mb-16 flex flex-col md:flex-row items-center gap-8 border border-surface-border">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-brand-primary mb-2 italic">TrustGuard</h2>
          <p className="text-brand-gray text-lg">
            Our comprehensive protection for every guest and host. Included with every booking for total peace of mind.
          </p>
        </div>
        <Button variant="outline">Learn about TrustGuard</Button>
      </div>

      {/* Help Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {SUPPORT_CATEGORIES.map((cat, idx) => (
          <motion.div
            key={cat.id}
            whileHover={{ y: -5 }}
            className="p-6 border border-surface-border rounded-bnb hover:shadow-premium transition-all cursor-pointer"
          >
            <div className="text-4xl mb-4">{cat.icon}</div>
            <h3 className="font-bold text-lg mb-2">{cat.title}</h3>
            <p className="text-brand-gray text-sm leading-relaxed">{cat.description}</p>
          </motion.div>
        ))}
      </div>

      {/* Urgent Flows */}
      <section className="bg-white border-2 border-brand-dark rounded-bnb p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h3 className="text-xl font-bold mb-1">Safety Concern or Emergency?</h3>
          <p className="text-brand-gray italic">Our 24/7 Response Team is standing by to assist with any safety issue.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost">Report Concern</Button>
          <Button variant="secondary">Contact Safety Team</Button>
        </div>
      </section>
    </div>
  );
}
