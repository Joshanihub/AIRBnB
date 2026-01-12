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
  Save
} from 'lucide-react';

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Business Settings</h1>
        <p className="text-sm text-gray-500">Configure your platform and business profile.</p>
      </div>

      <div className="grid gap-8">
        {/* General Settings */}
        <section className="bg-white p-8 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 mb-6 text-gray-900 font-bold">
            <Building2 className="w-5 h-5 text-primary" />
            <h2>General Information</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Business Name" defaultValue="AIRBnb - Coastal Luxury" />
            <Input label="Business Category" defaultValue="BnB / Hospitality" />
            <Input label="Primary Email" defaultValue="admin@coastal-bnb.com" icon={Mail} />
            <Input label="Primary Phone" defaultValue="+254 712 345 678" icon={Phone} />
          </div>
        </section>

        {/* Regional Settings */}
        <section className="bg-white p-8 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 mb-6 text-gray-900 font-bold">
            <Globe className="w-5 h-5 text-primary" />
            <h2>Region & Currency</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Base Currency</label>
              <select className="w-full p-3 border rounded-lg outline-none focus:ring-1 focus:ring-primary bg-white">
                <option>USD ($)</option>
                <option>KES (KSh)</option>
                <option>EUR (€)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Timezone</label>
              <select className="w-full p-3 border rounded-lg outline-none focus:ring-1 focus:ring-primary bg-white">
                <option>Nairobi (GMT+3)</option>
                <option>London (GMT+0)</option>
                <option>New York (GMT-5)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="bg-white p-8 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 mb-6 text-gray-900 font-bold">
            <Bell className="w-5 h-5 text-primary" />
            <h2>Notification Preferences</h2>
          </div>
          <div className="space-y-4">
            {[
              'Email me for new bookings',
              'Notify me about guest reviews',
              'Send weekly performance reports',
              'Alert me on low inventory supplies',
            ].map((item, i) => (
              <label key={i} className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 cursor-pointer transition">
                <span className="text-sm font-medium text-gray-700">{item}</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-primary" />
              </label>
            ))}
          </div>
        </section>

        {/* Action Bar */}
        <div className="flex items-center justify-between p-6 bg-primary/5 rounded-2xl border border-primary/10">
          <div className="flex items-center gap-3 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <p className="text-sm font-medium">Last updated on Oct 12, 2024</p>
          </div>
          <Button onClick={handleSave} isLoading={isSaving} className="gap-2 px-8">
            <Save className="w-4 h-4" /> Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
