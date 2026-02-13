'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';

const SUPPORT_CATEGORIES = [
  { id: 'safety', title: 'Safety & Security', icon: '🛡️', description: 'Report urgent safety concerns or incidents.' },
  { id: 'booking', title: 'Cancellations & Refunds', icon: '💰', description: 'Manage reservations and refund status.' },
  { id: 'hosting', title: 'Hosting Support', icon: '🏠', description: 'Help with listing operations and earnings.' },
  { id: 'tech', title: 'Account & Technical', icon: '⚙️', description: 'Troubleshoot login or app functionality issues.' },
];

export default function SupportCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [helpResults, setHelpResults] = useState<any[]>([]);
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketCategory, setTicketCategory] = useState('tech');
  const [safetyMessage, setSafetyMessage] = useState('');
  const [safetyLocation, setSafetyLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const searchHelp = async (q: string) => {
    const response = await api.get('/support/help/search', { params: { q } });
    setHelpResults(response.data?.results || []);
  };

  useEffect(() => {
    searchHelp('');
  }, []);

  const submitTicket = async () => {
    if (ticketMessage.trim().length < 10) {
      alert('Please provide more details (at least 10 characters).');
      return;
    }

    try {
      setLoading(true);
      await api.post('/support/tickets', {
        subject: 'Support request',
        category: ticketCategory,
        message: ticketMessage.trim()
      });
      setTicketMessage('');
      alert('Support ticket submitted successfully.');
    } catch (error: any) {
      alert(error?.response?.data?.error || 'Failed to submit ticket. Please login and try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitSafetyReport = async () => {
    if (safetyMessage.trim().length < 10) {
      alert('Please provide incident details (at least 10 characters).');
      return;
    }

    try {
      setLoading(true);
      await api.post('/support/safety-report', {
        description: safetyMessage.trim(),
        location: safetyLocation.trim(),
        severity: 'high'
      });
      setSafetyMessage('');
      setSafetyLocation('');
      alert('Safety report submitted. Our team is reviewing it now.');
    } catch (error: any) {
      alert(error?.response?.data?.error || 'Failed to submit safety report. Please login and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      <section className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-brand-dark mb-6">How can we help you?</h1>
        <div className="max-w-2xl mx-auto relative">
          <input
            type="text"
            placeholder="Search articles, safety guides, and policies..."
            className="w-full p-5 pl-14 text-lg border border-surface-border rounded-full shadow-premium focus:ring-2 focus:ring-brand-primary outline-none transition-all"
            value={searchQuery}
            onChange={async (e) => {
              const value = e.target.value;
              setSearchQuery(value);
              await searchHelp(value);
            }}
          />
          <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SUPPORT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={async () => {
              setTicketCategory(cat.id);
              await searchHelp(cat.id);
            }}
            className="p-6 border border-surface-border rounded-bnb hover:shadow-premium transition-all cursor-pointer text-left"
          >
            <div className="text-4xl mb-4">{cat.icon}</div>
            <h3 className="font-bold text-lg mb-2">{cat.title}</h3>
            <p className="text-brand-gray text-sm leading-relaxed">{cat.description}</p>
          </button>
        ))}
      </div>

      <section className="bg-white border border-surface-border rounded-bnb p-8">
        <h2 className="text-xl font-bold mb-4">Help Articles</h2>
        <div className="space-y-3">
          {helpResults.length === 0 ? (
            <p className="text-brand-gray">No articles matched your search.</p>
          ) : (
            helpResults.map((item) => (
              <div key={item.id} className="border border-surface-border rounded-xl p-4">
                <h3 className="font-semibold text-brand-dark">{item.title}</h3>
                <p className="text-brand-gray text-sm mt-1">{item.content}</p>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-surface-border rounded-bnb p-6 space-y-4">
          <h3 className="text-lg font-bold">Open Support Ticket</h3>
          <select
            className="w-full border border-surface-border rounded-xl p-3"
            value={ticketCategory}
            onChange={(e) => setTicketCategory(e.target.value)}
          >
            {SUPPORT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.title}</option>
            ))}
          </select>
          <textarea
            className="w-full border border-surface-border rounded-xl p-3 min-h-32"
            value={ticketMessage}
            onChange={(e) => setTicketMessage(e.target.value)}
            placeholder="Describe your issue..."
          />
          <Button onClick={submitTicket} disabled={loading}>Submit Ticket</Button>
        </div>

        <div className="border border-red-200 rounded-bnb p-6 space-y-4 bg-red-50/40">
          <h3 className="text-lg font-bold">Report Safety Concern</h3>
          <input
            className="w-full border border-surface-border rounded-xl p-3"
            value={safetyLocation}
            onChange={(e) => setSafetyLocation(e.target.value)}
            placeholder="Location (property or area)"
          />
          <textarea
            className="w-full border border-surface-border rounded-xl p-3 min-h-32"
            value={safetyMessage}
            onChange={(e) => setSafetyMessage(e.target.value)}
            placeholder="Describe the incident and immediate risk..."
          />
          <Button onClick={submitSafetyReport} disabled={loading}>Submit Safety Report</Button>
        </div>
      </section>
    </div>
  );
}
