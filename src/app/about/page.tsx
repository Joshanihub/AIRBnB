'use client';

import React from 'react';
import { ShieldCheck, Globe, Zap, Heart, Award, Users } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto mb-32 space-y-8 animate-in fade-in duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-black uppercase tracking-widest">
            <Globe size={14} className="fill-bnb-accent" /> Our Global Vision
          </div>
          <h1 className="text-5xl md:text-8xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            The Hospitality <br /> <span className="text-bnb-silver/40 text-4xl md:text-7xl">Operating System.</span>
          </h1>
          <p className="text-bnb-silver/60 text-xl font-medium leading-relaxed">
            We are not building another booking site. We are building the infrastructure for trust, intelligence, and high-end global travel.
          </p>
        </section>

        {/* Core Pillars */}
        <div className="grid md:grid-cols-3 gap-8 mb-32">
          {[
            {
              icon: <ShieldCheck size={32} />,
              title: "Trust as a Product",
              desc: "Every user and host is verified using biometric and behavioral patterns. We don't just hope for safety; we engineer it."
            },
            {
              icon: <Zap size={32} />,
              title: "AI-First Operations",
              desc: "From smart pricing to predictive maintenance, our platform handles the complexities so you can focus on the experience."
            },
            {
              icon: <Heart size={32} />,
              title: "Outcome Driven",
              desc: "We don't sell rooms. We sell outcomes—productive work trips, deep wellness recoveries, and seamless family bonding."
            }
          ].map((pillar, idx) => (
            <div key={idx} className="glass-panel p-10 rounded-[48px] border-white/5 space-y-6 group hover:border-bnb-accent/30 transition-all">
              <div className="w-16 h-16 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                {pillar.icon}
              </div>
              <h3 className="text-2xl font-bold text-bnb-cream tracking-tight">{pillar.title}</h3>
              <p className="text-bnb-silver/60 leading-relaxed font-medium">{pillar.desc}</p>
            </div>
          ))}
        </div>

        {/* Culture & Numbers */}
        <section className="p-12 md:p-24 rounded-[64px] glass-panel border-white/5 relative overflow-hidden mb-32">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-bnb-accent/5 blur-[120px] pointer-events-none" />
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-6xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
                Bridging the gap between <span className="text-bnb-accent">luxury & automation.</span>
              </h2>
              <p className="text-bnb-silver/60 text-lg leading-relaxed">
                Founded in 2024, Hearth (Global OS) was built to solve the fragmentation of the high-end short-term rental market. We provide professional hosts with enterprise-grade tools and travelers with guaranteed quality.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/careers">
                  <Button className="btn-primary h-14 px-10">Join our team</Button>
                </Link>
                <Link href="/press">
                  <Button variant="glass" className="h-14 px-10 border-white/10">Press Kit</Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[
                { label: "Global Markets", value: "140+" },
                { label: "Verified Assets", value: "12k+" },
                { label: "Trust Score Avg", value: "98%" },
                { label: "AI Decisions/Mo", value: "2.4M" },
              ].map((stat, i) => (
                <div key={i} className="p-8 rounded-[32px] bg-white/[0.02] border border-white/5 text-center">
                  <p className="text-4xl font-black text-bnb-cream tracking-tight mb-1">{stat.value}</p>
                  <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="text-center space-y-8">
          <h2 className="text-3xl font-bold text-bnb-cream tracking-tight">Ready to experience the future?</h2>
          <div className="flex justify-center gap-4">
            <Link href="/rooms">
              <Button size="lg" className="btn-primary px-12">Explore Stays</Button>
            </Link>
            <Link href="/become-owner">
              <Button size="lg" variant="glass" className="px-12 border-white/10">Become a Host</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
