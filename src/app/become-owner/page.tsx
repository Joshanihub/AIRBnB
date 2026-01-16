'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ShieldCheck, ArrowRight, Star, DollarSign, Zap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

export default function BecomeOwnerPage() {
  const router = useRouter();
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
        // Refresh session with new admin role
        login(token, data.user);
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
      <div className="max-w-4xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-bnb-accent text-[10px] font-bold uppercase tracking-widest">
              <Star className="w-3 h-3 fill-current" /> Partnership Program
            </div>
            <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter leading-tight">
              Turn your space into a <span className="text-bnb-accent">Global Retreat</span>
            </h1>
            <p className="text-bnb-silver/60 text-lg leading-relaxed">
              Join thousands of hosts earning extra income by sharing their luxury coastal properties with travelers worldwide.
            </p>
            
            <div className="space-y-4">
              <Benefit item="Automated M-Pesa Payouts" />
              <Benefit item="Professional Property Management Console" />
              <Benefit item="Verified Guest Network" />
            </div>
          </div>

          <div className="glass-panel p-10 rounded-[40px] border-white/5 shadow-2xl animate-in fade-in zoom-in-95 duration-700">
            <div className="mb-10">
              <h2 className="text-2xl font-bold text-bnb-cream">Property Registration</h2>
              <p className="text-xs text-bnb-silver/40 font-bold uppercase mt-1 tracking-widest">Launch your business console</p>
            </div>

            <form onSubmit={handleUpgrade} className="space-y-8">
              <Input 
                label="Business / Console Name"
                placeholder="e.g. Blue Lagoon Suites"
                icon={Building2}
                required
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
              />
              
              <div className="p-6 rounded-3xl bg-bnb-accent/5 border border-bnb-accent/10 flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-bnb-accent shrink-0" />
                <p className="text-[11px] text-bnb-silver/60 leading-relaxed">
                  By upgrading, you will get access to the Property Manager dashboard. Your account status will be instantly updated to <strong>Super Admin</strong>.
                </p>
              </div>

              <Button type="submit" isLoading={loading} className="w-full h-16 btn-primary shadow-2xl shadow-bnb-accent/20">
                Unlock Admin Console <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

function Benefit({ item }: { item: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center text-green-400">
        <ShieldCheck className="w-3.5 h-3.5" />
      </div>
      <span className="text-sm font-bold text-bnb-silver/80">{item}</span>
    </div>
  );
}
