'use client';

import React from 'react';
import { Download, FileText, Image as ImageIcon, Video, ExternalLink, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PressPage() {
  const assets = [
    { type: 'Brand Kit', name: 'Logos & Guidelines', size: '12 MB', icon: <ImageIcon /> },
    { type: 'Photography', name: 'Global Asset Gallery', size: '245 MB', icon: <Video /> },
    { type: 'Data Sheet', name: 'Market Performance 2024', size: '4 MB', icon: <FileText /> },
  ];

  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Header */}
        <section className="max-w-4xl mb-32 space-y-8 animate-in fade-in duration-700">
          <h1 className="text-5xl md:text-8xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
            Press & Media <br /> <span className="text-bnb-silver/40 text-4xl md:text-7xl">Resources.</span>
          </h1>
          <p className="text-bnb-silver/60 text-xl font-medium leading-relaxed max-w-2xl">
            Everything you need to tell the story of the world&apos;s most intelligent hospitality OS.
          </p>
        </section>

        <div className="grid lg:grid-cols-3 gap-12 mb-32">
          {/* Main Press Contacts */}
          <div className="lg:col-span-1 space-y-8">
            <div className="glass-panel p-8 rounded-[40px] border-bnb-accent/20 bg-bnb-accent/[0.02] space-y-6">
              <h3 className="text-xl font-bold text-bnb-cream">Media Inquiries</h3>
              <p className="text-sm text-bnb-silver/60 leading-relaxed">For interview requests, data points, or platform deep-dives, reach our global press team.</p>
              <div className="space-y-4">
                <a href="mailto:press@hearth-global.os" className="flex items-center gap-3 text-bnb-accent font-black text-xs uppercase tracking-widest hover:underline">
                  <Mail size={16} /> press@hearth-global.os
                </a>
              </div>
            </div>

            <div className="glass-panel p-8 rounded-[40px] border-white/5 space-y-6">
              <h3 className="text-xl font-bold text-bnb-cream">Latest Announcements</h3>
              <div className="space-y-6">
                {[
                  { date: "Oct 12, 2024", title: "Hearth Expands to 14 New European Markets" },
                  { date: "Sep 28, 2024", title: "Smart Stay Intelligence™ Reaches 1M Daily Users" },
                  { date: "Aug 15, 2024", title: "The 2024 Global Trust Index Report" }
                ].map((news, i) => (
                  <div key={i} className="group cursor-pointer">
                    <p className="text-[10px] font-bold text-bnb-silver/30 uppercase tracking-widest mb-1">{news.date}</p>
                    <h4 className="text-sm font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors leading-snug">{news.title}</h4>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Media Assets */}
          <div className="lg:col-span-2 space-y-12">
            <h2 className="text-3xl font-black text-bnb-cream tracking-tight">Download Assets</h2>
            <div className="grid gap-6">
              {assets.map((asset, idx) => (
                <div key={idx} className="glass-panel p-8 rounded-[32px] border-white/5 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-bnb-silver/40 group-hover:text-bnb-accent transition-colors">
                      {asset.icon}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-bnb-cream">{asset.name}</h4>
                      <p className="text-xs text-bnb-silver/40 uppercase font-black tracking-widest">{asset.type} • {asset.size}</p>
                    </div>
                  </div>
                  <Button variant="glass" className="h-12 w-12 p-0 rounded-xl border-white/10">
                    <Download size={18} />
                  </Button>
                </div>
              ))}
            </div>

            <div className="p-12 rounded-[48px] bg-white/[0.02] border border-dashed border-white/10 text-center">
                <h3 className="text-xl font-bold text-bnb-cream mb-4">Need specific data?</h3>
                <p className="text-bnb-silver/40 text-sm mb-8 max-w-md mx-auto leading-relaxed">Our research team can provide localized market insights and sustainability metrics for your region.</p>
                <Button variant="primary" className="h-14 px-10">Request Data Access</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
