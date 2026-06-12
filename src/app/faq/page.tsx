'use client';

import Link from 'next/link';
import { Search, ChevronRight, MessageSquare, Phone, Mail, Clock } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

const faqCategories = [
  {
    id: 'booking',
    title: 'Booking & Reservations',
    faqs: [
      {
        q: 'How do I book a property?',
        a: 'Browse available properties, select your dates, and click "Book". You\'ll be guided through the payment process.'
      },
      {
        q: 'Can I modify my booking?',
        a: 'Yes, you can modify dates or cancel based on the host\'s cancellation policy. Changes are subject to availability.'
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We accept all major credit cards, PayPal, Apple Pay, and Google Pay. Some regions may have additional payment options.'
      }
    ]
  },
  {
    id: 'payment',
    title: 'Payments & Refunds',
    faqs: [
      {
        q: 'When do I pay for my booking?',
        a: 'Payment is processed when your booking is confirmed. You\'ll see the breakdown of cleaning fees and service fees before completing payment.'
      },
      {
        q: 'What if I need to cancel?',
        a: 'Refund eligibility depends on the host\'s cancellation policy. You can view the policy before booking.'
      },
      {
        q: 'Is my payment secure?',
        a: 'Yes, all payments are encrypted and processed through secure payment gateways complying with industry standards.'
      }
    ]
  },
  {
    id: 'hosting',
    title: 'Hosting',
    faqs: [
      {
        q: 'How do I become a host?',
        a: 'Click "Become a Host" and follow the setup process. You\'ll need to verify your identity and provide property details.'
      },
      {
        q: 'How much can I earn?',
        a: 'Earnings depend on location, property type, and demand. Check our hosting resources for pricing strategies.'
      },
      {
        q: 'What are the requirements to host?',
        a: 'You must be 18+, have a valid ID, and comply with local regulations. Specific requirements vary by location.'
      }
    ]
  }
];

export default function FAQPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(faqCategories[0].id);
  const [searchTerm, setSearchTerm] = useState('');

  const currentCategory = faqCategories.find(cat => cat.id === selectedCategory);
  const filteredFaqs = currentCategory?.faqs.filter(faq =>
    faq.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.a.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-12 mt-20 pb-16">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl font-bold text-bnb-cream mb-3">Frequently Asked Questions</h1>
        <p className="text-lg text-bnb-silver/80">
          Find answers to common questions about booking and hosting
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto px-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40" />
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent/50"
          />
        </div>
      </div>

      {/* Category Tabs & Content */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {faqCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-bnb-accent text-bnb-dark'
                  : 'glass-panel text-bnb-silver hover:text-bnb-cream'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* FAQs List */}
        <div className="space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-bnb-silver/60">No results found. Try a different search term.</p>
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => (
              <details
                key={idx}
                className="group glass-panel rounded-xl p-4 border border-white/10 hover:border-bnb-accent/30 cursor-pointer transition-all"
              >
                <summary className="flex items-start gap-3 font-semibold text-bnb-cream select-none">
                  <ChevronRight className="w-5 h-5 text-bnb-silver/60 group-open:rotate-90 transition-transform mt-0.5 flex-shrink-0" />
                  <span>{faq.q}</span>
                </summary>
                <div className="mt-4 pl-8 text-bnb-silver/80">
                  {faq.a}
                </div>
              </details>
            ))
          )}
        </div>
      </div>

      {/* Contact Section */}
      <div className="max-w-4xl mx-auto px-4">
        <div className="glass-panel rounded-3xl p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">Still have questions?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/support" className="group">
              <div className="p-6 rounded-xl glass-panel border border-white/10 hover:border-bnb-accent/30 transition-all text-center group-hover:scale-105">
                <MessageSquare className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
                <h3 className="font-bold text-bnb-cream">Chat Support</h3>
                <p className="text-sm text-bnb-silver/70 mt-2">Talk to our support team</p>
              </div>
            </Link>

            <div className="p-6 rounded-xl glass-panel border border-white/10 text-center">
              <Phone className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
              <h3 className="font-bold text-bnb-cream">Call Us</h3>
              <p className="text-sm text-bnb-silver/70 mt-2">1-800-AIRBNB-1</p>
            </div>

            <div className="p-6 rounded-xl glass-panel border border-white/10 text-center">
              <Mail className="w-8 h-8 text-bnb-accent mx-auto mb-3" />
              <h3 className="font-bold text-bnb-cream">Email</h3>
              <p className="text-sm text-bnb-silver/70 mt-2">support@airbnb.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
