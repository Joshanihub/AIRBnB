'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, ChevronLeft, ArrowRight, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: Challenge

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleFetchQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/security-question?email=${email}`);
      const data = await res.json();
      if (res.ok) {
        setQuestion(data.question);
        setStep(2);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/verify-challenge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, answer })
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/reset-password?token=${data.reset_token}`);
      } else {
        alert(data.message);
      }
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

          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Identity Recovery</h1>
            <p className="text-bnb-silver/60 font-medium text-sm leading-relaxed">
              Step {step}: {step === 1 ? 'Verify Email' : 'Security Challenge'}
            </p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleFetchQuestion} className="space-y-8">
              <Input label="Registered Email" type="email" placeholder="name@example.com" icon={Mail} required value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary group">
                Continue Recovery <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyChallenge} className="space-y-8 animate-in slide-in-from-right-4 duration-500">
              <div className="p-6 rounded-3xl bg-bnb-accent/5 border border-bnb-accent/10 flex items-center gap-4">
                <ShieldQuestion className="w-8 h-8 text-bnb-accent" />
                <p className="text-xs text-bnb-cream font-bold leading-relaxed">{question}</p>
              </div>
              <Input label="Your Secret Answer" placeholder="Enter answer..." icon={ShieldCheck} required value={answer} onChange={(e) => setAnswer(e.target.value)} />
              <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary">
                Verify Identity
              </Button>
              <button type="button" onClick={() => setStep(1)} className="w-full text-xs font-bold text-bnb-silver/40 uppercase tracking-widest hover:text-bnb-cream">Go Back</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
