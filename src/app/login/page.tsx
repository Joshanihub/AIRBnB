'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, ChevronRight, Lock, User, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';

export default function LoginPage() {
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [step, setStep] = useState(1); // 1: Input, 2: OTP (for phone)

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-lg glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className={clsx(
          "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl transition-colors duration-700",
          isAdminLogin ? "bg-blue-500/10" : "bg-bnb-accent/10"
        )}></div>
        <div className={clsx(
          "absolute -bottom-24 -left-24 w-48 h-48 rounded-full blur-3xl transition-colors duration-700",
          isAdminLogin ? "bg-blue-500/5" : "bg-bnb-accent/5"
        )}></div>

        <div className="relative z-10">
          <div className="text-center mb-10">
            {isAdminLogin && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-3 h-3" /> Property Manager
              </div>
            )}
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">
              {isAdminLogin ? "Admin Console" : "Welcome Back"}
            </h1>
            <p className="text-bnb-silver/60 font-medium text-sm">
              {isAdminLogin 
                ? "Manage your properties and bookings in one place." 
                : "Experience premium hospitality again."
              }
            </p>
          </div>
          
          <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
            <button 
              onClick={() => { setMethod('phone'); setStep(1); }}
              className={clsx(
                "flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300",
                method === 'phone' 
                  ? (isAdminLogin ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20")
                  : "text-bnb-silver/50 hover:text-bnb-silver"
              )}
            >
              Phone Number
            </button>
            <button 
              onClick={() => { setMethod('email'); setStep(1); }}
              className={clsx(
                "flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300",
                method === 'email' 
                  ? (isAdminLogin ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20")
                  : "text-bnb-silver/50 hover:text-bnb-silver"
              )}
            >
              Email Address
            </button>
          </div>

          {method === 'phone' ? (
            <div className="space-y-6">
              {step === 1 ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Business Phone</label>
                    <div className="flex gap-3">
                      <div className="bg-white/5 px-4 flex items-center justify-center rounded-2xl border border-white/10 font-bold text-bnb-cream">
                        +254
                      </div>
                      <div className="flex-1">
                        <Input 
                          type="tel" 
                          placeholder="712345678"
                          icon={Phone}
                        />
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setStep(2)}
                    className={clsx(
                      "w-full py-4 group",
                      isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white" : "btn-primary"
                    )}
                  >
                    Send Verification <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <p className="text-bnb-silver/70 font-medium">We've sent a 6-digit code to your phone.</p>
                  </div>
                  <div className="flex justify-between gap-3 mb-8">
                    {[...Array(6)].map((_, i) => (
                      <input 
                        key={i}
                        type="text" 
                        maxLength={1}
                        className={clsx(
                          "w-full aspect-square text-center bg-white/5 border border-white/10 rounded-2xl text-2xl font-bold text-bnb-cream focus:ring-4 outline-none transition-all",
                          isAdminLogin ? "focus:border-blue-500 focus:ring-blue-500/10" : "focus:border-bnb-accent focus:ring-bnb-accent/10"
                        )}
                      />
                    ))}
                  </div>
                  <Button className={clsx("w-full py-4", isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white" : "btn-primary")}>
                    Verify & Sign In
                  </Button>
                  <button onClick={() => setStep(1)} className={clsx("w-full text-sm font-bold mt-6 transition-all", isAdminLogin ? "text-blue-400" : "text-bnb-accent")}>
                    Resend code
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <Input 
                label="Manager Email"
                type="email" 
                placeholder="admin@yourbusiness.com"
                icon={Mail}
              />
              <Input 
                label="Console Password"
                type="password" 
                placeholder="••••••••"
                icon={Lock}
              />
              <Button className={clsx("w-full py-4", isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white" : "btn-primary")}>
                Access Console
              </Button>
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col gap-4">
            <button 
              onClick={() => setIsAdminLogin(!isAdminLogin)}
              className="text-sm font-bold text-bnb-silver/60 hover:text-bnb-cream transition-colors flex items-center justify-center gap-2"
            >
              {isAdminLogin ? (
                <>Switch to Guest Login</>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-bnb-accent" />
                  Are you a Property Manager? <span className="text-bnb-accent">Login here</span>
                </>
              )}
            </button>
            <p className="text-sm text-bnb-silver/60 font-medium text-center">
              Don't have an account? <Link href="/register" className="text-bnb-accent font-bold hover:text-bnb-accent/80 transition-colors">Create one for free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
