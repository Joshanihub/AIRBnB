'use client';

import { useState, useEffect } from 'react';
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
  Smartphone,
  CreditCard,
  Wallet
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function SettingsPage() {
  const { user, token, login } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  
  const [payoutData, setPayoutData] = useState({
    business_phone: '',
    bank_account_number: '',
    payout_preference: 'mpesa'
  });

  useEffect(() => {
    if (user) {
      setPayoutData({
        business_phone: user.business_phone || user.phone || '',
        bank_account_number: user.bank_account_number || '',
        payout_preference: user.payout_preference || 'mpesa'
      });
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/v1/auth/profile`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payoutData)
      });

      if (res.ok) {
        const updated = await res.json();
        login(token!, updated.user);
        alert("Payout configurations updated successfully!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-10 animate-in fade-in duration-700 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">System Configuration</h1>
        <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage your business profile and financial payout preferences.</p>
      </div>

      <div className="grid gap-10">
        
        {/* Payout & Revenue Settings */}
        <section className="glass-panel p-10 rounded-[40px] border-bnb-accent/10 bg-bnb-accent/[0.01]">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Wallet className="w-5 h-5" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Payout Configuration</h2>
                <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest mt-1">Destination for your property revenue</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Preferred Method</label>
              <div className="flex gap-4">
                <button 
                  onClick={() => setPayoutData({...payoutData, payout_preference: 'mpesa'})}
                  className={clsx(
                    "flex-1 p-4 rounded-2xl border flex items-center gap-3 transition-all",
                    payoutData.payout_preference === 'mpesa' ? "bg-bnb-accent/10 border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver/40"
                  )}
                >
                  <Smartphone className="w-4 h-4" /> <span className="text-xs font-bold">M-Pesa</span>
                </button>
                <button 
                  onClick={() => setPayoutData({...payoutData, payout_preference: 'bank'})}
                  className={clsx(
                    "flex-1 p-4 rounded-2xl border flex items-center gap-3 transition-all",
                    payoutData.payout_preference === 'bank' ? "bg-bnb-accent/10 border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver/40"
                  )}
                >
                  <CreditCard className="w-4 h-4" /> <span className="text-xs font-bold">Bank A/C</span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {payoutData.payout_preference === 'mpesa' ? (
                <Input 
                  label="Registered Business Number (M-Pesa)" 
                  placeholder="254..." 
                  value={payoutData.business_phone}
                  onChange={e => setPayoutData({...payoutData, business_phone: e.target.value})}
                  icon={Smartphone}
                />
              ) : (
                <Input 
                  label="Bank Account Number" 
                  placeholder="0000 0000 0000" 
                  value={payoutData.bank_account_number}
                  onChange={e => setPayoutData({...payoutData, bank_account_number: e.target.value})}
                  icon={CreditCard}
                />
              )}
            </div>
          </div>
          
          <div className="mt-10 p-6 rounded-3xl bg-bnb-accent/[0.03] border border-white/5 flex items-start gap-4">
             <ShieldCheck className="w-5 h-5 text-green-400 shrink-0" />
             <p className="text-[11px] text-bnb-silver/60 leading-relaxed">
               All payments made by guests for your properties will be escrowed and deposited into this verified account weekly. Revenue is protected by end-to-end encryption.
             </p>
          </div>
        </section>

        {/* Existing General Settings */}
        <section className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Building2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Business Profile</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="Business Name" defaultValue={user?.business_name || "AIRBnb - Coastal Luxury"} />
            <Input label="Industry" defaultValue="BnB / Hospitality" />
            <Input label="Primary Support Email" defaultValue={user?.email || "admin@coastal-bnb.com"} icon={Mail} />
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row items-center justify-between p-8 glass-panel rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02]">
          <div className="flex items-center gap-4 mb-6 md:mb-0">
            <ShieldCheck className="w-10 h-10 text-bnb-accent opacity-50" />
            <div>
                <p className="text-bnb-cream font-bold text-sm tracking-tight">Security Verified</p>
                <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest">Payout paths are encrypted</p>
            </div>
          </div>
          <Button onClick={handleSave} isLoading={isSaving} className="btn-primary h-14 px-12 gap-3 text-base">
            <Save className="w-5 h-5" /> Save Configuration
          </Button>
        </div>
      </div>
    </div>
  );
}

function clsx(...args: any[]) {
  return args.filter(Boolean).join(' ');
}
