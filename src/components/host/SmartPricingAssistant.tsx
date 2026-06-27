'use client';

import { useState } from 'react';
import { Sparkles, TrendingUp, DollarSign, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';

interface SmartPricingAssistantProps {
  roomId: string;
  currentPrice: number;
  onPriceUpdate: (newPrice: number) => void;
}

export function SmartPricingAssistant({ roomId, currentPrice, onPriceUpdate }: SmartPricingAssistantProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    suggestedPrice: number;
    confidenceScore: number;
    reasoning: string;
    marketDemandLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'PEAK';
  } | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/rooms/${roomId}/smart-pricing`);
      setSuggestion(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to analyze pricing.');
    } finally {
      setLoading(false);
    }
  };

  const getDemandColor = (level: string) => {
    switch (level) {
      case 'PEAK': return 'text-rose-500 bg-rose-50 border-rose-200';
      case 'HIGH': return 'text-bnb-accent bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-blue-500 bg-blue-50 border-blue-200';
      case 'LOW': return 'text-gray-500 bg-gray-50 border-gray-200';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  const applyPrice = async () => {
    if (!suggestion) return;
    try {
      // Optmistic UI Update
      onPriceUpdate(suggestion.suggestedPrice);
      // Actual API call
      await api.put(`/rooms/${roomId}`, { price_per_night: suggestion.suggestedPrice });
      toast.success('Price updated successfully!');
      setSuggestion(null);
    } catch (err) {
      toast.error('Failed to update price');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden relative">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-bnb-accent via-rose-400 to-orange-400"></div>
      
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-bnb-accent" />
              Smart Pricing Assistant
            </h3>
            <p className="text-gray-500 text-sm mt-1">AI-driven analysis to maximize your revenue</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-bnb-accent" />
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-5 mb-6 flex justify-between items-center border border-gray-100">
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Current Price</p>
            <p className="text-2xl font-bold text-gray-900">${currentPrice.toLocaleString()}</p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Analyzing Market...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Analyze Pricing
              </span>
            )}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 text-rose-600 rounded-xl text-sm mb-6 border border-rose-100">
            {error}
          </div>
        )}

        {suggestion && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border-2 border-bnb-accent/20 bg-orange-50/50 relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-5">
                  <DollarSign className="w-32 h-32" />
                </div>
                <p className="text-sm font-semibold text-gray-600 mb-1">Suggested Rate</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-extrabold text-gray-900">${suggestion.suggestedPrice}</p>
                  <span className="text-gray-500 font-medium">/ night</span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getDemandColor(suggestion.marketDemandLevel)}`}>
                    {suggestion.marketDemandLevel} DEMAND
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between p-5 rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-gray-600">AI Confidence</p>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="flex items-end gap-1 mb-2">
                    <p className="text-3xl font-bold text-gray-900">{suggestion.confidenceScore}%</p>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div 
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${suggestion.confidenceScore}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-bnb-accent" /> AI Reasoning
              </p>
              <p className="text-gray-600 text-sm leading-relaxed">
                {suggestion.reasoning}
              </p>
            </div>

            <button
              onClick={applyPrice}
              className="w-full flex items-center justify-center gap-2 py-4 bg-bnb-accent text-white rounded-xl font-bold text-lg hover:shadow-lg hover:scale-[1.02] transition-all"
            >
              Apply ${suggestion.suggestedPrice} Rate
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
