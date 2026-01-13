'use client';

import Link from 'next/link';
import { User, Mail, Phone, Lock, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-xl glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-bnb-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-bnb-accent/5 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Join AIRBnb</h1>
            <p className="text-bnb-silver/60 font-medium">Start your journey into premium comfort.</p>
          </div>
          
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="First Name" 
                placeholder="John"
                icon={User}
              />
              <Input 
                label="Last Name" 
                placeholder="Doe"
                icon={User}
              />
            </div>
            <Input 
              label="Email Address" 
              type="email"
              placeholder="john@example.com"
              icon={Mail}
            />
            <Input 
              label="Phone Number" 
              type="tel"
              placeholder="0712 345 678"
              icon={Phone}
            />
            <Input 
              label="Password" 
              type="password"
              placeholder="••••••••"
              icon={Lock}
            />
            
            <div className="pt-6">
              <Button className="btn-primary w-full py-4 group">
                Create Account <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </form>

          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-bnb-silver/60 font-medium">
              Already a member? <Link href="/login" className="text-bnb-accent font-bold hover:text-bnb-accent/80 transition-colors">Sign in to your account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
