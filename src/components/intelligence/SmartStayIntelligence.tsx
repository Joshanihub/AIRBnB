'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Zap, ShieldCheck, Lock, ChevronRight, BarChart3, AlertCircle } from 'lucide-react';
import api from '@/services/api';
import { clsx } from 'clsx';
import { GatedFeature } from '../common/GatedFeature';
import { Button } from '../ui/Button';
import Link from 'next/link';

interface SmartStayIntelligenceProps {
    roomId: number;
    mode: 'client' | 'admin';
}

export const SmartStayIntelligence: React.FC<SmartStayIntelligenceProps> = ({ roomId, mode }) => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const endpoint = mode === 'client'
                    ? `/intelligence/client/${roomId}`
                    : `/intelligence/admin/${roomId}`;
                const res = await api.get(endpoint);
                setData(res.data);
            } catch (err: any) {
                if (err.response?.status !== 403) {
                    setError(err.response?.data?.message || 'Failed to load intelligence profile');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [roomId, mode]);

    const featureCode = mode === 'client' ? 'SMART_STAY_INTELLIGENCE_CLIENT' : 'SMART_STAY_INTELLIGENCE_ADMIN';

    return (
        <GatedFeature
            featureCode={featureCode}
            fallback={<IntelligencePlaceholder mode={mode} />}
        >
            <div className="glass-panel p-8 rounded-[40px] border-bnb-accent/20 bg-bnb-accent/[0.02] space-y-8 animate-in fade-in duration-700">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-bnb-cream tracking-tight">Smart Stay Intelligence™</h3>
                            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Powered by Hearth AI</p>
                        </div>
                    </div>
                    {mode === 'client' && (
                        <div className="text-right">
                            <p className="text-3xl font-black text-bnb-accent">{data?.matchScore}%</p>
                            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Match Score</p>
                        </div>
                    )}
                </div>

                {mode === 'client' ? (
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
                            <div className="flex items-center gap-2 text-bnb-accent">
                                <TrendingUp size={16} />
                                <span className="text-xs font-bold uppercase tracking-widest">{data?.priceAnalysis?.label}</span>
                            </div>
                            <p className="text-sm text-bnb-silver/80 leading-relaxed font-medium">
                                {data?.priceAnalysis?.insight}
                            </p>
                        </div>
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
                            <div className="flex items-center gap-2 text-bnb-accent">
                                <ShieldCheck size={16} />
                                <span className="text-xs font-bold uppercase tracking-widest">Outcome Match</span>
                            </div>
                            <p className="text-sm text-bnb-silver/80 leading-relaxed font-medium">
                                {data?.outcomePrediction?.why}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
                            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Potential Revenue Leak</p>
                            <p className="text-2xl font-black text-bnb-cream">${data?.revenueAnalysis?.potentialLeak}</p>
                            <p className="text-xs text-bnb-silver/60 italic leading-relaxed">&quot;{data?.revenueAnalysis?.insight}&quot;</p>
                        </div>
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
                            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Occupancy Forecast</p>
                            <p className="text-2xl font-black text-bnb-cream">{data?.occupancyForecast?.nextMonth}%</p>
                            <p className="text-xs text-bnb-silver/60">Confidence: {data?.occupancyForecast?.confidence}</p>
                        </div>
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-3">
                            <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{data?.riskAssessment?.label}</p>
                            <div className={clsx(
                                "text-xs font-bold px-2 py-1 rounded-full w-fit",
                                data?.riskAssessment?.maintenanceRisk === 'High' ? "bg-error/10 text-error" : "bg-success/10 text-success"
                            )}>
                                Risk: {data?.riskAssessment?.maintenanceRisk}
                            </div>
                            <p className="text-xs text-bnb-silver/60 italic leading-relaxed">{data?.riskAssessment?.advice}</p>
                        </div>
                    </div>
                )}
            </div>
        </GatedFeature>
    );
};

const IntelligencePlaceholder = ({ mode }: { mode: 'client' | 'admin' }) => (
    <div className="relative group overflow-hidden rounded-[40px] border border-white/5 bg-white/[0.01]">
        <div className="p-8 blur-[2px] opacity-40 pointer-events-none space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Sparkles size={24} />
                </div>
                <div className="space-y-2">
                    <div className="h-4 w-48 bg-white/10 rounded" />
                    <div className="h-2 w-32 bg-white/5 rounded" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="h-24 bg-white/5 rounded-3xl" />
                <div className="h-24 bg-white/5 rounded-3xl" />
            </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bnb-dark/60 to-bnb-dark/90 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-bnb-accent/20 flex items-center justify-center text-bnb-accent mb-6 animate-pulse">
                <Lock size={32} />
            </div>
            <h4 className="text-2xl font-black text-bnb-cream tracking-tight mb-2">Smart Stay Intelligence™</h4>
            <p className="text-bnb-silver/60 text-sm max-w-sm mb-8">
                {mode === 'client'
                    ? "Unlock predictive booking insights, personalized match scores, and price value analysis."
                    : "Unlock occupancy forecasting, revenue leak detection, and predictive maintenance alerts."}
            </p>
            <Link href="/pricing">
                <Button className="btn-primary h-14 px-10 gap-2">
                    Upgrade to Premium <ChevronRight size={16} />
                </Button>
            </Link>
        </div>
    </div>
);
