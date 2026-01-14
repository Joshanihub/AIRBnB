'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  Building2, 
  Mail, 
  Phone, 
  Bell, 
  Globe, 
  ShieldCheck,
  Save,
  Moon,
  ChevronRight
} from 'lucide-react';

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  return (
    <div className="max-w-5xl space-y-10 animate-in fade-in duration-700">
      <div>
        <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">System Configuration</h1>
        <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage your business profile and automation preferences.</p>
      </div>

      <div className="grid gap-10">
        {/* General Settings */}
        <section className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-bnb-accent/5 blur-3xl rounded-full" />
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Business Profile</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="Business Name" defaultValue="AIRBnb - Coastal Luxury" />
            <Input label="Industry" defaultValue="BnB / Hospitality" />
            <Input label="Primary Support Email" defaultValue="admin@coastal-bnb.com" icon={Mail} />
            <Input label="Primary Business Phone" defaultValue="+254 712 345 678" icon={Phone} />
          </div>
        </section>

        {/* Regional & UI */}
        <section className="glass-panel p-10 rounded-[40px] border-white/5">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Regional & Experience</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Default Currency</label>
              <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-bnb-cream outline-none focus:ring-2 focus:ring-bnb-accent/40 appearance-none">
                <option className="bg-bnb-dark">USD ($) - International</option>
                <option className="bg-bnb-dark">KES (KSh) - Local</option>
                <option className="bg-bnb-dark">EUR (€) - European</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Theme Mode</label>
              <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5">
                <span className="text-bnb-cream text-sm flex items-center gap-2">
                    <Moon className="w-4 h-4 text-bnb-accent" /> Premium Dark
                </span>
                <span className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest bg-bnb-accent/10 px-3 py-1 rounded-full border border-bnb-accent/20">Active</span>
              </div>
            </div>
          </div>
        </section>

        {/* Automation & Notifications */}
        <section className="glass-panel p-10 rounded-[40px] border-white/5">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Bell className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Smart Notifications</h2>
          </div>
          <div className="space-y-4">
            {[
              { t: 'Instant Booking Alerts', d: 'Receive push notifications for every new guest reservation.' },
              { t: 'M-Pesa Transaction Pings', d: 'Get alerted as soon as payment is confirmed via Daraja.' },
              { t: 'Automated Financial Summaries', d: 'Weekly PDF reports sent to your primary email.' },
              { t: 'Guest Review Notifications', d: 'Get notified when a guest leaves feedback for moderation.' },
            ].map((item, i) => (
              <label key={i} className="flex items-center justify-between p-6 rounded-3xl border border-white/5 bg-white/5 hover:bg-white/[0.08] cursor-pointer transition-all group">
                <div className="flex-1">
                  <span className="text-sm font-bold text-bnb-cream block mb-1">{item.t}</span>
                  <span className="text-xs text-bnb-silver/40 leading-relaxed">{item.d}</span>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-bnb-cream after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-bnb-accent"></div>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row items-center justify-between p-8 glass-panel rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02]">
          <div className="flex items-center gap-4 mb-6 md:mb-0">
            <div className="w-12 h-12 rounded-full bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
                <p className="text-bnb-cream font-bold text-sm tracking-tight">Security Verified</p>
                <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest">System integrity at 100%</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
             <span className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-[0.2em] hidden sm:block">Last saved 2h ago</span>
             <Button onClick={handleSave} isLoading={isSaving} className="btn-primary h-14 px-12 gap-3 text-base shadow-2xl shadow-bnb-accent/30">
                <Save className="w-5 h-5" /> Save Configuration
             </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
