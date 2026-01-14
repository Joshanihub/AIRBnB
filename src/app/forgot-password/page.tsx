'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ChevronLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setStep] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) setStep(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-lg glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-bnb-accent/10 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <Link href="/login" className="inline-flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors mb-10 text-xs font-bold uppercase tracking-widest">
            <ChevronLeft className="w-4 h-4" /> Back to Login
          </Link>

          {!submitted ? (
            <>
              <div className="mb-10 text-center">
                <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Forgot Password</h1>
                <p className="text-bnb-silver/60 font-medium text-sm leading-relaxed">
                  Enter your verified email and we'll send you a link to reset your console access.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <Input 
                  label="Registered Email"
                  type="email" 
                  placeholder="name@example.com"
                  icon={Mail}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button 
                  type="submit" 
                  isLoading={loading}
                  className="w-full py-4 btn-primary group"
                >
                  Send Reset Link <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center py-10 animate-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-green-400">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold text-bnb-cream tracking-tight mb-4">Secure Link Sent</h2>
              <p className="text-bnb-silver/60 leading-relaxed mb-10">
                If an account exists for <span className="text-bnb-cream font-bold">{email}</span>, 
                you will receive a password reset link shortly.
              </p>
              <Link href="/login">
                <Button variant="ghost" className="text-bnb-accent font-bold underline underline-offset-8">
                  Return to Login
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
