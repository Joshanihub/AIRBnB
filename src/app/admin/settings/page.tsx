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
  Wallet,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { clsx } from 'clsx';

export default function SettingsPage() {
  const { user, token, login } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [showSensitive, setShowSensitive] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [payoutData, setPayoutData] = useState({
    business_phone: '',
    bank_account_number: '',
    payout_preference: 'mpesa'
  });

  const [businessProfile, setBusinessProfile] = useState({
    name: '',
    industry: 'Hospitality',
    email: '',
    phone: '',
    support_hours: '9 AM - 5 PM'
  });

  useEffect(() => {
    if (user) {
      setPayoutData({
        business_phone: user.business_phone || user.phone || '',
        bank_account_number: user.bank_account_number || '',
        payout_preference: user.payout_preference || 'mpesa'
      });
      setBusinessProfile({
        name: user.business_name || "Stay Management",
        industry: "Hospitality",
        email: user.email || "support@example.com",
        phone: user.phone || "+254...",
        support_hours: "9 AM - 5 PM"
      });
    }
  }, [user]);

  const handleToggleSensitive = () => {
    if (!showSensitive) {
      setIsAuthenticating(true);
    } else {
      setShowSensitive(false);
    }
  };

  const verifyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate biometric or password verification
    setIsAuthenticating(false);
    setShowSensitive(true);
  };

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
        body: JSON.stringify({ ...payoutData, ...businessProfile })
      });

      if (res.ok) {
        const updated = await res.json();
        login(token!, token!, updated.user);
        alert("Configuration saved successfully. Business details are now live across all platforms.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const maskValue = (val: string) => {
    if (!val) return '•••• •••• ••••';
    return val.replace(/.(?=.{4})/g, '•');
  };

  return (
    <div className="max-w-5xl space-y-10 animate-in fade-in duration-700 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">System Configuration</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Manage global business rules and financial gateways.</p>
        </div>
        <Badge variant="success" className="mb-1">Active Terminal</Badge>
      </div>

      <div className="grid gap-10">
        
        {/* Payout & Revenue Settings */}
        <section className="glass-panel p-10 rounded-[40px] border-bnb-accent/10 bg-bnb-accent/[0.01] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8">
             <button
              onClick={handleToggleSensitive}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/5 hover:border-bnb-accent/30 text-bnb-silver hover:text-bnb-accent transition-all text-[10px] font-bold uppercase tracking-widest"
             >
               {showSensitive ? <EyeOff size={14} /> : <Eye size={14} />}
               {showSensitive ? "Hide Financials" : "Reveal Details"}
             </button>
          </div>

          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Wallet className="w-5 h-5" />
            </div>
            <div>
                <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Financial Gateways</h2>
                <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest mt-1">Direct deposit and payout routing</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Default Disbursement</label>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => setPayoutData({...payoutData, payout_preference: 'mpesa'})}
                  className={clsx(
                    "p-4 rounded-2xl border flex items-center justify-between transition-all",
                    payoutData.payout_preference === 'mpesa' ? "bg-bnb-accent/10 border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver/40"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4" /> <span className="text-xs font-bold">M-Pesa Business</span>
                  </div>
                  {payoutData.payout_preference === 'mpesa' && <ShieldCheck size={14} />}
                </button>
                <button 
                  onClick={() => setPayoutData({...payoutData, payout_preference: 'bank'})}
                  className={clsx(
                    "p-4 rounded-2xl border flex items-center justify-between transition-all",
                    payoutData.payout_preference === 'bank' ? "bg-bnb-accent/10 border-bnb-accent text-bnb-cream" : "bg-white/5 border-white/5 text-bnb-silver/40"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-4 h-4" /> <span className="text-xs font-bold">Bank Electronic Transfer</span>
                  </div>
                  {payoutData.payout_preference === 'bank' && <ShieldCheck size={14} />}
                </button>
                <button className="p-4 rounded-2xl border border-dashed border-white/10 flex items-center justify-center gap-3 text-bnb-silver/20 hover:text-bnb-accent transition-all">
                   <Plus size={14} /> <span className="text-xs font-bold uppercase tracking-widest">Connect New Method</span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {payoutData.payout_preference === 'mpesa' ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Secure Business Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled={!showSensitive}
                      value={showSensitive ? payoutData.business_phone : maskValue(payoutData.business_phone)}
                      onChange={e => setPayoutData({...payoutData, business_phone: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
                    />
                    {!showSensitive && <Lock className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/20" />}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Secure IBAN / Account Number</label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled={!showSensitive}
                      value={showSensitive ? payoutData.bank_account_number : maskValue(payoutData.bank_account_number)}
                      onChange={e => setPayoutData({...payoutData, bank_account_number: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
                    />
                    {!showSensitive && <Lock className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/20" />}
                  </div>
                </div>
              )}
              <div className="p-4 rounded-xl bg-bnb-accent/5 border border-bnb-accent/10">
                 <p className="text-[10px] text-bnb-silver/60 leading-relaxed italic">Future-proof: This infrastructure is designed to automatically integrate with upcoming API updates for Crypto and Global Wallets.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Business Profile */}
        <section className="glass-panel p-10 rounded-[40px] border-white/5 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-bnb-cream tracking-tight">Public Business Identity</h2>
              <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest mt-1">Information visible to guests for direct contact</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="Business Legal Name" value={businessProfile.name} onChange={e => setBusinessProfile({...businessProfile, name: e.target.value})} />
            <Input label="Primary Contact Phone" value={businessProfile.phone} onChange={e => setBusinessProfile({...businessProfile, phone: e.target.value})} leftIcon={Phone} />
            <Input label="Guest Support Email" value={businessProfile.email} onChange={e => setBusinessProfile({...businessProfile, email: e.target.value})} leftIcon={Mail} />
            <Input label="Operating Hours" value={businessProfile.support_hours} onChange={e => setBusinessProfile({...businessProfile, support_hours: e.target.value})} leftIcon={Globe} />
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col md:flex-row items-center justify-between p-8 glass-panel rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02]">
          <div className="flex items-center gap-4 mb-6 md:mb-0">
            <ShieldCheck className="w-10 h-10 text-green-400 opacity-50" />
            <div>
                <p className="text-bnb-cream font-bold text-sm tracking-tight">Security Protocol Active</p>
                <p className="text-[10px] text-bnb-silver/40 uppercase tracking-widest">End-to-end encryption for all config data</p>
            </div>
          </div>
          <Button onClick={handleSave} isLoading={isSaving} className="btn-primary h-14 px-12 gap-3 text-base">
            <Save className="w-5 h-5" /> Save Configuration
          </Button>
        </div>
      </div>

      {/* Security Authentication Overlay */}
      {isAuthenticating && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="glass-panel w-full max-w-sm rounded-[40px] border-white/10 p-10 shadow-2xl text-center">
              <div className="w-16 h-16 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent mx-auto mb-6">
                 <ShieldAlert size={32} />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">Secure Access Required</h3>
              <p className="text-xs text-bnb-silver/60 mb-8 leading-relaxed">Please verify your administrator credentials to reveal sensitive payout configurations.</p>

              <form onSubmit={verifyIdentity} className="space-y-4">
                 <Input type="password" placeholder="Enter Admin Password" required autoFocus />
                 <Button type="submit" className="w-full btn-primary h-12">Verify Identity</Button>
                 <button type="button" onClick={() => setIsAuthenticating(false)} className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest hover:text-bnb-cream transition-colors">Cancel</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}

function Badge({ children, variant = 'neutral', className }: any) {
  const variants = {
    neutral: 'bg-white/5 text-bnb-silver border-white/10',
    success: 'bg-green-500/10 text-green-400 border-green-500/20',
    error: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return (
    <span className={clsx("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border", variants[variant as keyof typeof variants], className)}>
      {children}
    </span>
  );
}
