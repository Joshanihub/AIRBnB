'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ShieldCheck, ArrowRight, Star, DollarSign, Zap, Globe, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';

export default function BecomeOwnerPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, token, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState('');

  const handleUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      router.push('/register?role=admin');
      return;
    }

    setLoading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${API_URL}/rooms/become-owner`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ business_name: businessName })
      });

      if (res.ok) {
        const data = await res.json();
        login(token, token, data.user);
        router.push('/admin');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 bg-bnb-dark">
      <div className="max-w-[1200px] mx-auto space-y-32">

        {/* Hero Section */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-bnb-accent text-[10px] font-bold uppercase tracking-widest">
              <Star className="w-3 h-3 fill-current" /> {t('footer.why_host')}
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
              Scale your <br /> <span className="text-bnb-accent">Global Portfolio.</span>
            </h1>
            <p className="text-bnb-silver/60 text-xl font-medium leading-relaxed">
              Hearth Global OS isn&apos;t just a platform; it&apos;s your business partner. Automate payouts, optimize rates with market insights, and reach high-trust travelers.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-6">
              <Benefit icon={<DollarSign />} title="Smart Payouts" desc="Global currency support and automated reconciliation." />
              <Benefit icon={<TrendingUp />} title="Yield tools" desc="Pricing insights to maximize your property ROI." />
              <Benefit icon={<ShieldCheck />} title="Trust Shield" desc="Manually verified guest network with trust scores." />
              <Benefit icon={<Globe />} title="Global Reach" desc="Instant exposure to travelers in 140+ countries." />
            </div>
          </div>

          <div className="glass-panel p-10 rounded-[40px] border-white/5 shadow-2xl animate-in fade-in zoom-in-95 duration-700">
            <div className="mb-10">
              <h2 className="text-2xl font-black text-bnb-cream tracking-tight">Onboard your asset</h2>
              <p className="text-xs text-bnb-silver/40 font-bold uppercase mt-1 tracking-widest">Launch your business console</p>
            </div>

            <form onSubmit={handleUpgrade} className="space-y-8">
              <Input 
                label="Property Brand / Company Name"
                placeholder="e.g. Royal Coast Residences"
                leftIcon={Building2}
                required
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
              />
              
              <div className="p-6 rounded-3xl bg-bnb-accent/5 border border-bnb-accent/10 flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-bnb-accent shrink-0" />
                <p className="text-[11px] text-bnb-silver/60 leading-relaxed">
                  By joining, you agree to our <strong>Global Host Standards</strong>. Your account will be upgraded to the Professional Hosting console instantly.
                </p>
              </div>

              <Button type="submit" isLoading={loading} className="w-full h-16 btn-primary shadow-2xl shadow-bnb-accent/20">
                Initialize Console <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </form>
          </div>
        </div>

        {/* Comparison Section */}
        <section className="space-y-16">
            <div className="text-center space-y-4">
                <h2 className="text-4xl font-black text-bnb-cream tracking-tight">Standard Platforms vs. <span className="text-bnb-accent text-glow">Global OS</span></h2>
                <p className="text-bnb-silver/40 uppercase tracking-widest text-xs font-bold">Why serious hosts choose Hearth</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-8 opacity-50">
                    <h3 className="text-xl font-bold text-bnb-silver">Other Booking Sites</h3>
                    <ul className="space-y-4">
                        <ComparisonItem label="Basic manual pricing" isNegative />
                        <ComparisonItem label="Passive guest verification" isNegative />
                        <ComparisonItem label="Fragmented messaging" isNegative />
                        <ComparisonItem label="Slow regional payouts" isNegative />
                    </ul>
                </div>
                <div className="p-10 rounded-[48px] glass-panel border-bnb-accent/30 bg-bnb-accent/[0.02] space-y-8">
                    <h3 className="text-xl font-bold text-bnb-cream flex items-center gap-3">
                        <Zap className="text-bnb-accent fill-bnb-accent" /> Global OS Hosting
                    </h3>
                    <ul className="space-y-4">
                        <ComparisonItem label="Demand-aware smart pricing" />
                        <ComparisonItem label="Biometric & Behavioral Trust Scores" />
                        <ComparisonItem label="Unified Multi-Channel Communications" />
                        <ComparisonItem label="Instant Global Payout Infrastructure" />
                    </ul>
                </div>
            </div>
        </section>
      </div>
    </div>
  );
}

function Benefit({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="space-y-2">
      <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
        {icon}
      </div>
      <h4 className="font-bold text-bnb-cream text-sm">{title}</h4>
      <p className="text-[11px] text-bnb-silver/40 leading-relaxed">{desc}</p>
    </div>
  );
}

function ComparisonItem({ label, isNegative = false }: { label: string, isNegative?: boolean }) {
    return (
        <li className="flex items-center gap-3">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isNegative ? 'bg-white/10 text-bnb-silver/40' : 'bg-bnb-accent/20 text-bnb-accent'}`}>
                {isNegative ? <ArrowRight size={12} className="rotate-45" /> : <ShieldCheck size={12} />}
            </div>
            <span className={`text-sm font-bold ${isNegative ? 'text-bnb-silver/40' : 'text-bnb-cream'}`}>{label}</span>
        </li>
    );
}
