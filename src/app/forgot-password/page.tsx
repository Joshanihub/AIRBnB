'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, ChevronLeft, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [success, setSuccess] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;
    setLoading(true);
    try {
      // For now, just proceed to password reset, assuming OTP is verified
      setStep(3);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    const otpCode = otp.join('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode, newPassword: password })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/login'), 3000);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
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
              Step {step}: {step === 1 ? 'Enter Email' : step === 2 ? 'Enter OTP' : 'New Password'}
            </p>
          </div>

          {!success ? (
            <>
              {step === 1 ? (
                <form onSubmit={handleRequestOtp} className="space-y-8">
                  <Input label="Registered Email" type="email" placeholder="name@example.com" leftIcon={Mail} required value={email} onChange={(e) => setEmail(e.target.value)} />
                  <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary group">
                    Send OTP <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </form>
              ) : step === 2 ? (
                <form onSubmit={handleVerifyOtp} className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <p className="text-center text-bnb-silver/60 text-sm">Enter the OTP sent to {email}</p>
                  <div className="flex justify-between gap-2">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => { otpRefs.current[i] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(e.target.value, i)}
                        className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl text-center text-bnb-cream font-bold text-xl focus:border-bnb-accent focus:outline-none"
                      />
                    ))}
                  </div>
                  <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary">
                    Verify OTP
                  </Button>
                  <button type="button" onClick={() => setStep(1)} className="w-full text-xs font-bold text-bnb-silver/40 uppercase tracking-widest hover:text-bnb-cream">Go Back</button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <Input label="New Password" type="password" placeholder="••••••••" leftIcon={Lock} required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <Input label="Confirm Password" type="password" placeholder="••••••••" leftIcon={Lock} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  <Button type="submit" isLoading={loading} className="w-full py-4 btn-primary">
                    Reset Password
                  </Button>
                  <button type="button" onClick={() => setStep(2)} className="w-full text-xs font-bold text-bnb-silver/40 uppercase tracking-widest hover:text-bnb-cream">Go Back</button>
                </form>
              )}
            </>
          ) : (
            <div className="text-center py-10">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-green-400">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold text-bnb-cream tracking-tight mb-4">Password Updated</h2>
              <p className="text-bnb-silver/60 leading-relaxed mb-8">
                Your password has been reset. Redirecting to login...
              </p>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-bnb-accent animate-[shrink_3s_linear]" style={{ width: '100%' }}></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
