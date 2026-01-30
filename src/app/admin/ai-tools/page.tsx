'use client';

import { useState } from 'react';
import { Sparkles, MessageSquare, Bot, Zap, Settings, ArrowRight, ShieldCheck, Globe, Languages } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

export default function AIToolsPage() {
  const [isAiActive, setIsAiActive] = useState(true);

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-bnb-accent font-bold uppercase tracking-[0.2em] text-[10px] mb-2">
             <Sparkles className="w-3 h-3" /> Enterprise Intelligence
          </div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">AI Guest Concierge</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Automated guest communication and intelligent stay management.</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
           <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-4">Automation Status</span>
           <button
            onClick={() => setIsAiActive(!isAiActive)}
            className={clsx(
              "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
              isAiActive ? "bg-green-500 text-white shadow-lg shadow-green-500/20" : "bg-white/10 text-bnb-silver"
            )}
           >
             <div className={clsx("w-2 h-2 rounded-full animate-pulse", isAiActive ? "bg-white" : "bg-bnb-silver/40")} />
             {isAiActive ? 'Active' : 'Paused'}
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Real-time Stats */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border-white/5">
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Inquiries Handled</p>
              <p className="text-3xl font-bold text-bnb-cream">1,284</p>
              <p className="text-[10px] text-green-400 font-bold mt-2">+92% Auto-resolved</p>
            </div>
            <div className="glass-panel p-6 rounded-3xl border-white/5">
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Avg. Response Time</p>
              <p className="text-3xl font-bold text-bnb-accent">14s</p>
              <p className="text-[10px] text-bnb-silver/40 font-bold mt-2">Human avg: 45m</p>
            </div>
            <div className="glass-panel p-6 rounded-3xl border-white/5">
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-2">Guest Sentiment</p>
              <p className="text-3xl font-bold text-green-400">9.8/10</p>
              <p className="text-[10px] text-bnb-silver/40 font-bold mt-2">Based on AI feedback</p>
            </div>
          </div>

          {/* AI Activity Log */}
          <div className="glass-panel rounded-[40px] border-white/5 overflow-hidden">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-bnb-cream flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-bnb-accent" />
                Live Automation Feed
              </h3>
              <Button variant="ghost" className="text-[10px] uppercase tracking-widest font-bold text-bnb-silver/40 hover:text-bnb-accent transition-colors">
                View History
              </Button>
            </div>
            <div className="p-4 space-y-4">
              {[
                { guest: 'John D.', property: 'Ocean Villa', action: 'Answered "What is the WiFi password?"', time: '2m ago' },
                { guest: 'Sarah M.', property: 'City Suite', action: 'Confirmed "Check-in instructions sent"', time: '15m ago' },
                { guest: 'Michael K.', property: 'Rural Cabin', action: 'Recommended "Local diving spots"', time: '1h ago' },
              ].map((log, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-white/[0.02] transition-colors group">
                  <div className="w-10 h-10 rounded-full bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
                    <Bot size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{log.action}</p>
                    <p className="text-xs text-bnb-silver/40">{log.guest} • {log.property}</p>
                  </div>
                  <span className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Configuration Sidebar */}
        <div className="space-y-8">
          <div className="glass-panel p-8 rounded-[40px] border-bnb-accent/10 bg-bnb-accent/[0.01]">
            <h3 className="text-lg font-bold text-bnb-cream mb-6 flex items-center gap-2">
              <Settings className="w-4 h-4 text-bnb-accent" />
              AI Behavior
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Translation Engine</label>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                   <div className="flex items-center gap-3">
                      <Languages className="w-4 h-4 text-bnb-accent" />
                      <span className="text-xs font-bold">12+ Languages</span>
                   </div>
                   <ShieldCheck className="w-4 h-4 text-green-400" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Tone of Voice</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50">
                  <option className="bg-bnb-dark">Helpful & Warm (Default)</option>
                  <option className="bg-bnb-dark">Professional & Formal</option>
                  <option className="bg-bnb-dark">Concise & Direct</option>
                </select>
              </div>
              <Button className="w-full btn-primary h-12 gap-2 text-xs">
                Update Knowledge Base <ArrowRight size={14} />
              </Button>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-[40px] border-white/5 relative overflow-hidden group">
             <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:rotate-12 transition-transform duration-700">
                <Sparkles size={80} className="text-bnb-accent" />
             </div>
             <h4 className="text-sm font-bold text-bnb-cream mb-2 tracking-tight">Smart Pricing Engine</h4>
             <p className="text-xs text-bnb-silver/60 leading-relaxed mb-6">
               Automatically adjust listing prices based on local events, seasonality, and occupancy trends.
             </p>
             <button className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest border-b border-bnb-accent/20 pb-1">
               Enable Auto-Pricing —
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
