'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import { Search, Shield, BookOpen, HelpCircle, Settings, AlertTriangle, Send, ChevronRight } from 'lucide-react';

const SUPPORT_CATEGORIES = [
  { id: 'safety', title: 'Safety & Security', icon: Shield, description: 'Report urgent safety concerns or incidents.', color: 'text-red-400 bg-red-500/10 border-red-500/20' },
  { id: 'booking', title: 'Cancellations & Refunds', icon: BookOpen, description: 'Manage reservations and refund status.', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  { id: 'hosting', title: 'Hosting Support', icon: HelpCircle, description: 'Help with listing operations and earnings.', color: 'text-bnb-accent bg-bnb-accent/10 border-bnb-accent/20' },
  { id: 'tech', title: 'Account & Technical', icon: Settings, description: 'Troubleshoot login or app functionality issues.', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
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
    try {
      const response = await api.get('/support/help/search', { params: { q } });
      setHelpResults(response.data?.results || []);
    } catch {
      setHelpResults([]);
    }
  };

  useEffect(() => { searchHelp(''); }, []);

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

  const inputClass = "w-full px-4 py-3 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors text-sm";

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
      {/* Hero Search */}
      <section className="text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-black text-bnb-cream tracking-tight">How can we help?</h1>
          <p className="text-bnb-silver/60 text-lg">Search our help center or choose a category below.</p>
        </div>
        <div className="max-w-2xl mx-auto relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40" />
          <input
            type="text"
            placeholder="Search articles, safety guides, and policies..."
            className="w-full py-4 pl-14 pr-5 text-base bg-bnb-silver/5 border border-bnb-silver/20 rounded-2xl text-bnb-cream placeholder:text-bnb-silver/40 outline-none focus:border-bnb-accent transition-colors"
            value={searchQuery}
            onChange={async (e) => {
              const value = e.target.value;
              setSearchQuery(value);
              await searchHelp(value);
            }}
          />
        </div>
      </section>

      {/* Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUPPORT_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={async () => { setTicketCategory(cat.id); await searchHelp(cat.id); }}
              className={`p-6 glass-panel border rounded-2xl hover:scale-[1.02] transition-all text-left group ${
                ticketCategory === cat.id ? 'border-bnb-accent bg-bnb-accent/5' : 'border-bnb-silver/10 hover:border-bnb-accent/30'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${cat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-bnb-cream mb-1.5 text-sm">{cat.title}</h3>
              <p className="text-bnb-silver/60 text-xs leading-relaxed">{cat.description}</p>
              <ChevronRight className="w-3.5 h-3.5 text-bnb-silver/30 group-hover:text-bnb-accent mt-3 transition-colors" />
            </button>
          );
        })}
      </div>

      {/* Help Articles */}
      <section className="glass-panel rounded-2xl border border-bnb-silver/10 p-6">
        <h2 className="text-base font-bold text-bnb-cream uppercase tracking-widest mb-4">Help Articles</h2>
        <div className="space-y-2">
          {helpResults.length === 0 ? (
            <div className="text-center py-10">
              <HelpCircle className="w-8 h-8 text-bnb-silver/20 mx-auto mb-3" />
              <p className="text-bnb-silver/40 text-sm">No articles matched your search.</p>
            </div>
          ) : (
            helpResults.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-bnb-silver/5 border border-bnb-silver/10 hover:border-bnb-accent/30 transition-colors">
                <h3 className="font-semibold text-bnb-cream text-sm">{item.title}</h3>
                <p className="text-bnb-silver/60 text-xs mt-1 leading-relaxed">{item.content}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Ticket & Safety Forms */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Support Ticket */}
        <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-xl bg-bnb-accent/15 flex items-center justify-center">
              <Send className="w-4 h-4 text-bnb-accent" />
            </div>
            <h3 className="text-base font-bold text-bnb-cream">Open Support Ticket</h3>
          </div>
          <select
            className={inputClass}
            value={ticketCategory}
            onChange={(e) => setTicketCategory(e.target.value)}
          >
            {SUPPORT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id} className="bg-bnb-dark">{cat.title}</option>
            ))}
          </select>
          <textarea
            className={`${inputClass} min-h-32 resize-none`}
            value={ticketMessage}
            onChange={(e) => setTicketMessage(e.target.value)}
            placeholder="Describe your issue in detail..."
          />
          <Button onClick={submitTicket} disabled={loading} variant="primary" className="w-full">
            {loading ? 'Submitting…' : 'Submit Ticket'}
          </Button>
        </div>

        {/* Safety Report */}
        <div className="glass-panel border border-red-500/20 bg-red-500/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-xl bg-red-500/15 border border-red-500/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <h3 className="text-base font-bold text-bnb-cream">Report Safety Concern</h3>
          </div>
          <input
            className={inputClass}
            value={safetyLocation}
            onChange={(e) => setSafetyLocation(e.target.value)}
            placeholder="Location (property address or area)"
          />
          <textarea
            className={`${inputClass} min-h-32 resize-none`}
            value={safetyMessage}
            onChange={(e) => setSafetyMessage(e.target.value)}
            placeholder="Describe the incident and any immediate risks..."
          />
          <button
            onClick={submitSafetyReport}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm transition-colors disabled:opacity-50"
          >
            {loading ? 'Submitting…' : 'Submit Safety Report'}
          </button>
        </div>
      </section>
    </div>
  );
}
