'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Clock, Zap, Globe, Shield } from 'lucide-react';

export default function StatusPage() {
  const services = [
    { name: "Global Booking Engine", status: "Operational", uptime: "99.99%" },
    { name: "Smart Stay Intelligence™ API", status: "Operational", uptime: "99.95%" },
    { name: "Identity Verification (Biometric)", status: "Operational", uptime: "99.98%" },
    { name: "Messaging & Real-time Sync", status: "Operational", uptime: "100%" },
    { name: "Global Payment Processing", status: "Degraded Performance", uptime: "98.40%", issue: "KES (M-Pesa) gateway experiencing slight latency." },
  ];

  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20">
      <div className="max-w-[1000px] mx-auto px-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-16 pb-12 border-b border-white/5">
          <div>
            <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">System Status</h1>
            <p className="text-bnb-silver/40 text-sm mt-2 font-medium uppercase tracking-widest flex items-center gap-2">
              <Globe size={14} /> Global Infrastructure Monitoring
            </p>
          </div>
          <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-400">
            <CheckCircle2 size={20} />
            <span className="text-sm font-black uppercase tracking-widest">All Systems Normal</span>
          </div>
        </div>

        {/* Live Feed Card */}
        <div className="glass-panel p-10 rounded-[48px] border-white/5 space-y-10 mb-12">
          {services.map((service, idx) => (
            <div key={idx} className="flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-bnb-cream">{service.name}</h3>
                {service.issue && <p className="text-xs text-bnb-accent font-medium italic">{service.issue}</p>}
              </div>
              <div className="flex items-center gap-8">
                <div className="text-right">
                    <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest leading-none mb-1">Uptime (30d)</p>
                    <p className="text-sm font-black text-bnb-silver/60">{service.uptime}</p>
                </div>
                <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${
                    service.status === 'Operational' ? 'bg-green-500/10 text-green-400' : 'bg-bnb-accent/10 text-bnb-accent'
                }`}>
                    {service.status}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Incident History */}
        <div className="space-y-8">
            <h2 className="text-2xl font-black text-bnb-cream tracking-tight flex items-center gap-3">
                <Clock size={24} className="text-bnb-silver/20" /> Past Incidents
            </h2>
            <div className="space-y-4">
                {[
                    { date: "Oct 10", title: "Global CDN Sync Delay", type: "Resolved" },
                    { date: "Sep 22", title: "Identity API Maintenance", type: "Scheduled" }
                ].map((item, i) => (
                    <div key={i} className="glass-panel p-6 rounded-3xl border-white/5 flex items-center justify-between opacity-40 hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-6">
                            <span className="text-[10px] font-black text-bnb-silver/40 uppercase tracking-widest">{item.date}</span>
                            <span className="text-sm font-bold text-bnb-cream">{item.title}</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest">{item.type}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}
