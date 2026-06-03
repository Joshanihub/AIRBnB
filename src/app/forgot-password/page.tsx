'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, ChevronLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { createSupabaseBrowserClient } from '@/utils/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email');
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

          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Password Recovery</h1>
            <p className="text-bnb-silver/60 font-medium text-sm leading-relaxed">
              Enter your email and Supabase will send a secure reset link.
            </p>
          </div>

          {!success ? (
            <form onSubmit={handleRequestReset} className="space-y-8">
              <Input
                label="Registered Email"
                type="email"
                placeholder="name@example.com"
                leftIcon={Mail}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {error && (
                <p className="text-red-400 text-xs font-bold text-center bg-red-400/5 py-2 rounded-lg border border-red-400/10">
                  {error}
                </p>
              )}
              <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary group">
                Send Reset Link <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          ) : (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-green-400">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold text-bnb-cream tracking-tight mb-4">Check Your Inbox</h2>
              <p className="text-bnb-silver/60 leading-relaxed mb-8">
                Supabase sent the password reset link to {email}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
