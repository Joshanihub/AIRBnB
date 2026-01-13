'use client';

import { useState } from 'react';
import { ShieldCheck, Home, Globe, Zap, ArrowRight, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

export default function BecomeOwnerPage() {
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState('');

  const handleUpgrade = () => {
    // In a real app, call API: POST /api/v1/rooms/become-owner
    setStep(3);
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 bg-bnb-dark">
      <div className="max-w-4xl mx-auto">
        {step === 1 && (
          <div className="text-center space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-xs font-bold uppercase tracking-widest">
              SaaS Solutions
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-bnb-cream tracking-tighter leading-tight">
              Modernize Your <br /> <span className="text-bnb-accent">BnB Business</span>
            </h1>
            <p className="text-xl text-bnb-silver/60 max-w-2xl mx-auto leading-relaxed">
              Join hundreds of property owners who use our premium management platform 
              to automate bookings, payments, and guest experiences.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 pt-8 text-left">
              {[
                { title: 'Global Reach', desc: 'List your property to thousands of travelers.', icon: Globe },
                { title: 'Instant Payments', desc: 'Secure M-Pesa integration out of the box.', icon: Zap },
                { title: 'Smart Analytics', desc: 'Detailed reports on revenue and growth.', icon: ShieldCheck },
              ].map((feature, i) => (
                <div key={i} className="glass-panel p-8 rounded-3xl">
                  <feature.icon className="w-10 h-10 text-bnb-accent mb-6" />
                  <h3 className="text-bnb-cream font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-bnb-silver/50 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-12">
              <Button onClick={() => setStep(2)} className="btn-primary px-16 h-16 text-lg group">
                Start Hosting Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="max-w-lg mx-auto glass-panel p-10 md:p-16 rounded-[40px] animate-in zoom-in-95 duration-500">
            <Building2 className="w-16 h-16 text-bnb-accent mx-auto mb-8" />
            <h2 className="text-3xl font-bold text-bnb-cream text-center mb-4 tracking-tight">Your Business Profile</h2>
            <p className="text-bnb-silver/60 text-center mb-10 text-sm">How should guests identify your properties?</p>
            
            <div className="space-y-8">
              <Input 
                label="Business or Property Name" 
                placeholder="e.g. Serengeti Coastal Villas" 
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
              <Button onClick={handleUpgrade} className="btn-primary w-full h-14" disabled={!businessName}>
                Confirm & Upgrade Account
              </Button>
              <Button variant="ghost" onClick={() => setStep(1)} className="w-full text-bnb-silver">
                Go Back
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-8 animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto text-green-400">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <h2 className="text-4xl font-bold text-bnb-cream tracking-tight">You're All Set, {businessName}!</h2>
            <p className="text-lg text-bnb-silver/60 max-w-md mx-auto">
              Your account has been upgraded to **Admin**. You now have access to 
              the property management dashboard.
            </p>
            <div className="pt-8">
              <Link href="/admin">
                <Button className="btn-primary px-16 h-16 text-lg">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
