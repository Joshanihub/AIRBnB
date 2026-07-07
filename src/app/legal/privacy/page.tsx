'use client';

import React from 'react';
import { Shield, Lock, Eye, EyeOff, Database, Globe } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[900px] mx-auto px-6">

        {/* Header */}
        <div className="space-y-6 mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-black uppercase tracking-widest">
            <Shield size={14} className="fill-bnb-accent" /> Privacy Control
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Your data. <br /> <span className="text-bnb-silver/40">Your rules.</span>
          </h1>
          <p className="text-bnb-silver/60 text-lg font-medium leading-relaxed">
            Last Updated: October 2024. We believe privacy is a human right. Our platform is designed to minimize data collection and maximize your control.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-16">
          <section className="space-y-6">
            <h2 className="text-2xl font-black text-bnb-cream uppercase tracking-tight flex items-center gap-3">
                <Database size={24} className="text-bnb-accent" /> What we collect
            </h2>
            <div className="glass-panel p-8 rounded-[40px] border-white/5 space-y-6 text-bnb-silver/80 leading-relaxed font-medium">
                <p>We collect only what is necessary to facilitate a secure stay:</p>
                <ul className="list-disc pl-6 space-y-4">
                    <li><span className="text-bnb-cream font-bold">Identity Data:</span> Encrypted biometric hashes and verified document metadata. We never store raw document images after verification.</li>
                    <li><span className="text-bnb-cream font-bold">Booking Patterns:</span> Used by Smart Stay Intelligence™ to provide you with better recommendations.</li>
                    <li><span className="text-bnb-cream font-bold">Communication:</span> Hosted on our secure, encrypted servers for safety monitoring.</li>
                </ul>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-black text-bnb-cream uppercase tracking-tight flex items-center gap-3">
                <Globe size={24} className="text-bnb-accent" /> Global Rights (GDPR/CCPA)
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
                {[
                    { title: "Right to Erasure", desc: "Permanent account deletion and data wiping within 30 days of request." },
                    { title: "Data Portability", desc: "Download your entire travel history and profile data in machine-readable JSON." },
                    { title: "Right to Object", desc: "Opt-out of automated decision making and AI profiling at any time." },
                    { title: "Transparency", desc: "Know exactly who has access to your data and for what purpose." }
                ].map((item, i) => (
                    <div key={i} className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5">
                        <h4 className="text-bnb-cream font-bold mb-2">{item.title}</h4>
                        <p className="text-xs text-bnb-silver/40 leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>
          </section>

          <div className="p-12 rounded-[48px] bg-bnb-accent/[0.02] border border-bnb-accent/10 text-center">
              <h3 className="text-xl font-bold text-bnb-cream mb-4">Have questions?</h3>
              <p className="text-bnb-silver/40 text-sm mb-8">Our dedicated Privacy Team is available to help you manage your digital footprint.</p>
              <a href="mailto:privacy@hearth-global.os">
                <button className="bg-white/5 hover:bg-white/10 text-bnb-cream px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all">
                    Contact Privacy Officer
                </button>
              </a>
          </div>
        </div>
      </div>
    </div>
  );
}
