'use client';

import React from 'react';
import { FileText, Scale, Gavel, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[900px] mx-auto px-6">

        {/* Header */}
        <div className="space-y-6 mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-black uppercase tracking-widest">
            <Scale size={14} className="fill-bnb-accent" /> Platform Governance
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Terms of <br /> <span className="text-bnb-silver/40">Service.</span>
          </h1>
          <p className="text-bnb-silver/60 text-lg font-medium leading-relaxed">
            Effective October 2024. These terms govern your use of the AIRBnb Global OS platform and our hospitality services.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-16">
          <section className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-accent">
                    <Gavel size={24} />
                </div>
                <h2 className="text-2xl font-black text-bnb-cream uppercase tracking-tight">1. Core Agreement</h2>
            </div>
            <div className="glass-panel p-10 rounded-[40px] border-white/5 space-y-6 text-bnb-silver/80 leading-relaxed font-medium">
                <p>By accessing AIRBnb Global OS, you agree to adhere to our standards of high-end hospitality, transparency, and trust. Our platform acts as a bridge between verified hosts and travelers.</p>
                <div className="space-y-4">
                    <div className="flex gap-4">
                        <CheckCircle2 size={20} className="text-green-400 shrink-0" />
                        <p><span className="text-bnb-cream font-bold">Accuracy:</span> All listings must represent the physical reality of the asset with 98% accuracy.</p>
                    </div>
                    <div className="flex gap-4">
                        <CheckCircle2 size={20} className="text-green-400 shrink-0" />
                        <p><span className="text-bnb-cream font-bold">Trust Score:</span> Use of the platform is contingent on maintaining a Trust Score above 60%.</p>
                    </div>
                </div>
            </div>
          </section>

          <section className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-accent">
                    <ShieldAlert size={24} />
                </div>
                <h2 className="text-2xl font-black text-bnb-cream uppercase tracking-tight">2. Cancellation Policy</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
                    <h4 className="text-bnb-accent font-black text-[10px] uppercase tracking-widest mb-2">Standard Flow</h4>
                    <p className="text-sm text-bnb-silver/60 leading-relaxed">Full refund for cancellations made within 48 hours of booking, provided check-in is at least 14 days away.</p>
                </div>
                <div className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
                    <h4 className="text-bnb-accent font-black text-[10px] uppercase tracking-widest mb-2">Premium/Enterprise</h4>
                    <p className="text-sm text-bnb-silver/60 leading-relaxed">Subscribers enjoy extended 72-hour windows and partial credits for last-minute changes.</p>
                </div>
            </div>
          </section>

          <section className="space-y-8">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-accent">
                    <FileText size={24} />
                </div>
                <h2 className="text-2xl font-black text-bnb-cream uppercase tracking-tight">3. Global Compliance</h2>
            </div>
            <div className="glass-panel p-8 rounded-[40px] border-white/5 text-sm text-bnb-silver/60 space-y-4">
                <p>Users must comply with all local housing, tax, and safety laws in their respective jurisdictions. AIRBnb Global OS provides compliance flags but does not offer legal advice.</p>
                <p>Disputes are resolved through our integrated arbitration flow before escalating to legal jurisdictions.</p>
            </div>
          </section>

          <div className="text-center pt-12">
              <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">End of Terms of Service Document</p>
          </div>
        </div>
      </div>
    </div>
  );
}
