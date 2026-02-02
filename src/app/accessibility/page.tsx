'use client';

import React from 'react';
import { Accessibility, Eye, Ear, Keyboard, ShieldCheck } from 'lucide-react';

export default function AccessibilityPage() {
  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[900px] mx-auto px-6">

        {/* Header */}
        <div className="space-y-6 mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-black uppercase tracking-widest">
            <Accessibility size={14} className="fill-bnb-accent" /> Inclusion First
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Hospitality <br /> <span className="text-bnb-silver/40">without barriers.</span>
          </h1>
          <p className="text-bnb-silver/60 text-lg font-medium leading-relaxed">
            We are dedicated to ensuring that AIRBnb Global OS is accessible to everyone. Our platform and verified listings are engineered to support diverse physical and cognitive needs.
          </p>
        </div>

        {/* Core Standards */}
        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {[
            {
              icon: <Eye />,
              title: "Visual Accessibility",
              desc: "High-contrast themes, screen-reader optimized elements, and descriptive ALT text for every global listing."
            },
            {
              icon: <Keyboard />,
              title: "Full Keyboard Navigation",
              desc: "Every flow, from search to checkout, is fully navigable via keyboard for users with mobility impairments."
            },
            {
              icon: <Ear />,
              title: "Auditory Support",
              desc: "Visual notifications and transcripts for all video content and host communications."
            },
            {
              icon: <ShieldCheck />,
              title: "Verified Access",
              desc: "Listings marked with 'Accessible' are manually verified for step-free entry, wide doorways, and customized bathrooms."
            }
          ].map((item, i) => (
            <div key={i} className="glass-panel p-8 rounded-[40px] border-white/5 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-accent">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-bnb-cream">{item.title}</h3>
              <p className="text-sm text-bnb-silver/40 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Commitment Statement */}
        <div className="p-12 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-6">
            <h2 className="text-2xl font-black text-bnb-cream tracking-tight">Our WCAG 2.1 Commitment</h2>
            <p className="text-bnb-silver/60 leading-relaxed font-medium">
                AIRBnb Global OS strives to meet Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. We regularly audit our platform using both automated tools and human testing by users with disabilities.
            </p>
            <p className="text-bnb-silver/60 leading-relaxed font-medium">
                If you encounter any difficulty accessing our platform, please reach out to our dedicated support team at <span className="text-bnb-accent font-bold">accessibility@airbnb-global.os</span>.
            </p>
        </div>
      </div>
    </div>
  );
}
