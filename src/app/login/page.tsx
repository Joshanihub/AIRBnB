'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, ChevronRight, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginPage() {
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [step, setStep] = useState(1); // 1: Input, 2: OTP (for phone)

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10">
      <div className="w-full max-w-lg glass rounded-[40px] p-10 md:p-14 shadow-2xl border-secondary/30 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-accent/5 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-text-main tracking-tighter mb-3">Welcome Back</h1>
            <p className="text-text-main/60 font-medium">Experience premium hospitality again.</p>
          </div>
          
          <div className="flex p-1 bg-secondary/10 rounded-2xl mb-10">
            <button 
              onClick={() => { setMethod('phone'); setStep(1); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                method === 'phone' ? 'bg-primary text-text-main shadow-lg' : 'text-text-main/50 hover:text-text-main'
              }`}
            >
              Phone Number
            </button>
            <button 
              onClick={() => { setMethod('email'); setStep(1); }}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                method === 'email' ? 'bg-primary text-text-main shadow-lg' : 'text-text-main/50 hover:text-text-main'
              }`}
            >
              Email Address
            </button>
          </div>

          {method === 'phone' ? (
            <div className="space-y-6">
              {step === 1 ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-secondary uppercase tracking-widest ml-1">Your Phone</label>
                    <div className="flex gap-3">
                      <div className="glass px-4 flex items-center justify-center rounded-xl border-secondary/40 font-bold text-text-main">
                        +254
                      </div>
                      <Input 
                        type="tel" 
                        placeholder="712345678"
                        className="flex-1"
                        icon={Phone}
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={() => setStep(2)}
                    className="w-full py-4 rounded-2xl text-lg hover:bg-dark group transition-all duration-500"
                  >
                    Send Verification <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <p className="text-text-main/70 font-medium">We've sent a 6-digit code to your phone.</p>
                  </div>
                  <div className="flex justify-between gap-3 mb-8">
                    {[...Array(6)].map((_, i) => (
                      <input 
                        key={i}
                        type="text" 
                        maxLength={1}
                        className="w-full aspect-square text-center glass border-secondary/40 rounded-xl text-2xl font-bold text-text-main focus:border-accent focus:ring-4 focus:ring-accent/10 outline-none transition-all"
                      />
                    ))}
                  </div>
                  <Button className="w-full py-4 rounded-2xl text-lg hover:bg-dark">
                    Verify & Sign In
                  </Button>
                  <button onClick={() => setStep(1)} className="w-full text-sm font-bold text-accent hover:underline mt-4">
                    Resend code
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <Input 
                label="Email Address"
                type="email" 
                placeholder="name@example.com"
                icon={Mail}
              />
              <Input 
                label="Password"
                type="password" 
                placeholder="••••••••"
                icon={Lock}
              />
              <Button className="w-full py-4 rounded-2xl text-lg hover:bg-dark">
                Sign In
              </Button>
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-secondary/20 text-center">
            <p className="text-sm text-text-main/60 font-medium">
              Don't have an account? <Link href="/register" className="text-accent font-bold hover:underline">Create one for free</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
