'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, TrendingDown, Zap, BarChart3, Clock, Star,
  Sparkles, ChevronDown, ChevronUp, Loader2, AlertTriangle
} from 'lucide-react';
import { clsx } from 'clsx';

interface Insight {
  label: string;
  value: string;
  icon: 'calendar' | 'trending-down' | 'zap' | 'bar-chart' | 'clock' | 'star';
}

interface AvailabilityData {
  demandLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'PEAK';
  bestWindow: string;
  tip: string;
  insights: Insight[];
}

interface AvailabilitySuggestionsProps {
  roomId: string;
  title: string;
  location: string;
  pricePerNight: number;
  category?: string;
  bookedDates: string[];
}

const iconMap: Record<string, React.ReactNode> = {
  calendar: <Calendar className="w-4 h-4" />,
  'trending-down': <TrendingDown className="w-4 h-4" />,
  zap: <Zap className="w-4 h-4" />,
  'bar-chart': <BarChart3 className="w-4 h-4" />,
  clock: <Clock className="w-4 h-4" />,
  star: <Star className="w-4 h-4" />,
};

const demandConfig: Record<string, { label: string; color: string; bg: string; bar: string }> = {
  LOW: { label: 'Low Demand', color: 'text-success', bg: 'bg-success/10 border-success/20', bar: 'bg-success' },
  MEDIUM: { label: 'Moderate Demand', color: 'text-warning', bg: 'bg-warning/10 border-warning/20', bar: 'bg-warning' },
  HIGH: { label: 'High Demand', color: 'text-bnb-accent', bg: 'bg-bnb-accent/10 border-bnb-accent/20', bar: 'bg-bnb-accent' },
  PEAK: { label: 'Peak Season', color: 'text-error', bg: 'bg-error/10 border-error/20', bar: 'bg-error' },
};

const demandBarWidth: Record<string, string> = {
  LOW: 'w-1/4',
  MEDIUM: 'w-2/4',
  HIGH: 'w-3/4',
  PEAK: 'w-full',
};

export function AvailabilitySuggestions({
  roomId,
  title,
  location,
  pricePerNight,
  category,
  bookedDates,
}: AvailabilitySuggestionsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const { data, isLoading, isError } = useQuery<AvailabilityData>({
    queryKey: ['ai-availability', roomId, bookedDates.length],
    queryFn: async () => {
      const res = await fetch('/api/ai-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId, title, location, pricePerNight, category, bookedDates }),
      });
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
    enabled: bookedDates !== undefined, // Always run — works with empty array too
    staleTime: 1000 * 60 * 15, // 15-min cache
    retry: 1,
  });

  const demand = data ? demandConfig[data.demandLevel] ?? demandConfig.MEDIUM : null;

  return (
    <div className="rounded-[28px] bg-white/[0.03] border border-white/5 overflow-hidden">
      {/* Header — always visible */}
      <button
        onClick={() => setIsExpanded(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.02] transition-colors"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-bnb-cream">Availability Insights</p>
            <p className="text-[10px] font-bold text-bnb-silver/30 uppercase tracking-widest">
              AI-powered booking intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Demand pill — visible even when collapsed */}
          {demand && !isLoading && (
            <span className={clsx('px-2.5 py-1 rounded-full text-[10px] font-bold border', demand.bg, demand.color)}>
              {demand.label}
            </span>
          )}
          {isLoading && <Loader2 className="w-4 h-4 animate-spin text-bnb-accent" />}
          {isExpanded
            ? <ChevronUp className="w-4 h-4 text-bnb-silver/30" />
            : <ChevronDown className="w-4 h-4 text-bnb-silver/30" />
          }
        </div>
      </button>

      {/* Expandable body */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-5">
              {isLoading && (
                <div className="flex items-center gap-2 py-4 text-bnb-silver/40 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-bnb-accent" />
                  Analysing booking patterns...
                </div>
              )}

              {isError && (
                <div className="flex items-center gap-2 py-2 text-error text-xs">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Could not load insights. Try again later.
                </div>
              )}

              {data && !isLoading && (
                <>
                  {/* Demand bar */}
                  {demand && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Demand Level</p>
                        <p className={clsx('text-[10px] font-bold', demand.color)}>{demand.label}</p>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: undefined }}
                          className={clsx('h-full rounded-full transition-all duration-700', demand.bar, demandBarWidth[data.demandLevel])}
                        />
                      </div>
                    </div>
                  )}

                  {/* Best window banner */}
                  <div className="p-3 rounded-2xl bg-bnb-accent/5 border border-bnb-accent/10">
                    <p className="text-[10px] font-bold text-bnb-accent/70 uppercase tracking-widest mb-1">Best Booking Window</p>
                    <p className="text-sm font-semibold text-bnb-cream leading-snug">{data.bestWindow}</p>
                  </div>

                  {/* 4 insight tiles */}
                  <div className="grid grid-cols-2 gap-2">
                    {data.insights.map((insight, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.07 }}
                        className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1.5"
                      >
                        <div className="text-bnb-accent/60">
                          {iconMap[insight.icon] ?? <Sparkles className="w-4 h-4" />}
                        </div>
                        <p className="text-[11px] font-bold text-bnb-cream">{insight.value}</p>
                        <p className="text-[9px] text-bnb-silver/40 uppercase tracking-wider font-medium">{insight.label}</p>
                      </motion.div>
                    ))}
                  </div>

                  {/* Guest tip */}
                  {data.tip && (
                    <div className="flex items-start gap-2 p-3 rounded-2xl bg-white/[0.02] border border-white/5">
                      <Zap className="w-3.5 h-3.5 text-bnb-accent mt-0.5 shrink-0" />
                      <p className="text-[11px] text-bnb-silver/60 leading-relaxed">{data.tip}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
