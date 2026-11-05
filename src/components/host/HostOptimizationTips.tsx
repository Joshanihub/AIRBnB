'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Loader2, ChevronDown, ChevronUp,
  Camera, FileText, DollarSign, Wifi, CalendarDays, MapPin, Type, AlertTriangle
} from 'lucide-react';
import { clsx } from 'clsx';

interface OptimizationTip {
  category: string;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface OptimizationResult {
  overallScore: number;
  tips: OptimizationTip[];
}

interface HostOptimizationTipsProps {
  propertyId: string;
  propertyName: string;
}

const categoryIcon: Record<string, React.ReactNode> = {
  Photos: <Camera className="w-3.5 h-3.5" />,
  Description: <FileText className="w-3.5 h-3.5" />,
  Pricing: <DollarSign className="w-3.5 h-3.5" />,
  Amenities: <Wifi className="w-3.5 h-3.5" />,
  Availability: <CalendarDays className="w-3.5 h-3.5" />,
  Title: <Type className="w-3.5 h-3.5" />,
  Location: <MapPin className="w-3.5 h-3.5" />,
};

const priorityStyles: Record<string, string> = {
  HIGH: 'bg-error/10 text-error border-error/20',
  MEDIUM: 'bg-warning/10 text-warning border-warning/20',
  LOW: 'bg-success/10 text-success border-success/20',
};

const scoreColor = (score: number) =>
  score >= 80 ? 'text-success' : score >= 55 ? 'text-warning' : 'text-error';

// Get SVG stroke color from Tailwind colors (MIRA-compliant)
const getStrokeColor = (score: number) => {
  if (score >= 80) return 'rgb(16, 185, 129)'; // emerald-500 (success)
  if (score >= 55) return 'rgb(245, 158, 11)'; // amber-500 (warning)
  return 'rgb(239, 68, 68)'; // red-500 (error)
};

const scoreLabel = (score: number) =>
  score >= 80 ? 'Well Optimized' : score >= 55 ? 'Room to Improve' : 'Needs Attention';

export function HostOptimizationTips({ propertyId, propertyName }: HostOptimizationTipsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  const { data, isFetching, isError } = useQuery<OptimizationResult>({
    queryKey: ['optimization-tips', propertyId],
    queryFn: async () => {
      const res = await api.get(`/host/properties/${propertyId}/optimization-tips`);
      return res.data?.data;
    },
    enabled: hasFetched,
    staleTime: 1000 * 60 * 10, // Cache for 10 min — no need to re-run AI every click
    retry: 1,
  });

  const handleAnalyse = () => {
    setHasFetched(true);
    setIsExpanded(true);
  };

  return (
    <div className="mt-4 border-t border-white/5 pt-4">
      {/* Trigger button */}
      {!hasFetched && (
        <button
          onClick={handleAnalyse}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-bnb-accent/10 border border-bnb-accent/20 hover:bg-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Analyse Listing with AI
        </button>
      )}

      {/* Loading */}
      {hasFetched && isFetching && (
        <div className="flex items-center gap-2 text-bnb-silver/50 text-xs py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-bnb-accent" />
          Analysing {propertyName}...
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex items-center gap-2 text-error text-xs py-2">
          <AlertTriangle className="w-3.5 h-3.5" />
          Analysis failed. <button onClick={() => setHasFetched(true)} className="underline">Retry</button>
        </div>
      )}

      {/* Results */}
      {data && !isFetching && (
        <div className="space-y-3">
          {/* Score row + expand toggle */}
          <button
            onClick={() => setIsExpanded(v => !v)}
            className="w-full flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={getStrokeColor(data.overallScore)}
                    strokeWidth="3"
                    strokeDasharray={`${data.overallScore} 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className={clsx('absolute inset-0 flex items-center justify-center text-[10px] font-black', scoreColor(data.overallScore))}>
                  {data.overallScore}
                </span>
              </div>
              <div className="text-left">
                <p className={clsx('text-xs font-bold', scoreColor(data.overallScore))}>{scoreLabel(data.overallScore)}</p>
                <p className="text-[10px] text-bnb-silver/40 font-medium">{data.tips.length} suggestion{data.tips.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="text-white/55 group-hover:text-bnb-accent transition-colors">
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {/* Tips list */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 pt-1">
                  {data.tips.map((tip, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-bnb-accent/70">
                            {categoryIcon[tip.category] ?? <Sparkles className="w-3.5 h-3.5" />}
                          </span>
                          <p className="text-xs font-bold text-bnb-cream">{tip.title}</p>
                        </div>
                        <span className={clsx('px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border', priorityStyles[tip.priority])}>
                          {tip.priority}
                        </span>
                      </div>
                      <p className="text-[11px] text-bnb-silver/60 leading-relaxed pl-5">{tip.description}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
