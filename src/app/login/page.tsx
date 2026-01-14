'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [step, setStep] = useState(1); // 1: Input, 2: OTP (for phone)
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);

  // Function to normalize Kenyan phone numbers to 254XXXXXXXXX
  const normalizePhone = (input: string) => {
    let cleaned = input.replace(/\D/g, ''); // Remove non-digits
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1); // Remove leading 0
    if (cleaned.startsWith('254')) return cleaned; // Already has country code
    return `254${cleaned}`; // Add country code
  };

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const newOtp = [...otp];
      pastedData.split('').forEach((char, index) => {
        if (index < 6) newOtp[index] = char;
      });
      setOtp(newOtp);
      otpInputs.current[Math.min(pastedData.length, 5)]?.focus();
    }
  };

  const requestOtp = async () => {
    const fullPhone = normalizePhone(phone);
    if (fullPhone.length !== 12) {
        alert("Please enter a valid phone number (e.g. 0712345678)");
        return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/phone/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone })
      });
      const data = await res.json();
      if (res.ok) {
        setStep(2);
      } else {
        alert(data.message || "Failed to request OTP");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    const otpValue = otp.join('');
    const fullPhone = normalizePhone(phone);
    if (otpValue.length < 6) return;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/phone/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, otp: otpValue })
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
        if (data.user.role === 'admin') router.push('/admin');
        else router.push('/rooms');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      alert("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/email/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        login(data.token, data.user);
        if (data.user.role === 'admin') router.push('/admin');
        else router.push('/rooms');
      } else {
        alert(data.message || 'Invalid email or password');
      }
    } catch (err) {
      console.error(err);
      alert("Email login failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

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
                    <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">
                        {isAdminLogin ? "Business Phone" : "Your Phone"}
                    </label>
                    <div className="flex gap-3">
                      <div className="bg-white/5 px-4 flex items-center justify-center rounded-2xl border border-white/10 font-bold text-bnb-cream">
                        +254
                      </div>
                      <div className="flex-1">
                        <Input 
                          type="tel" 
                          placeholder={isAdminLogin ? "700000000" : "711222333"}
                          icon={Phone}
                          value={phone}
                          required
                          onChange={(e) => setPhone(e.target.value)}
                          autoComplete="tel"
                        />
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={requestOtp}
                    isLoading={loading}
                    className={clsx(
                      "w-full py-4 group",
                      isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white border-none" : "btn-primary"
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
                  <div className="flex justify-between gap-3 mb-8" onPaste={handlePaste}>
                    {otp.map((digit, i) => (
                      <input 
                        key={i}
                        ref={(el) => { otpInputs.current[i] = el; }}
                        type="text" 
                        inputMode="numeric"
                        pattern="\d*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(e.target.value, i)}
                        onKeyDown={(e) => handleKeyDown(e, i)}
                        className={clsx(
                          "w-full aspect-square text-center bg-white/5 border border-white/10 rounded-2xl text-2xl font-bold text-bnb-cream focus:ring-4 outline-none transition-all",
                          isAdminLogin ? "focus:border-blue-500 focus:ring-blue-500/10" : "focus:border-bnb-accent focus:ring-bnb-accent/10"
                        )}
                        aria-label={`Digit ${i + 1} of OTP`}
                      />
                    ))}
                  </div>
                  <Button 
                    onClick={verifyOtp}
                    isLoading={loading}
                    className={clsx("w-full py-4", isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white border-none" : "btn-primary")}
                  >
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
                label={isAdminLogin ? "Manager Email" : "Email Address"}
                type="email" 
                placeholder={isAdminLogin ? "admin@joshbnb.com" : "guest@example.com"}
                icon={Mail}
                value={email}
                required
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
              <Input 
                label={isAdminLogin ? "Console Password" : "Password"}
                type="password" 
                placeholder="••••••••"
                icon={Lock}
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <div className="flex justify-end">
                <Link href="/forgot-password" className={clsx("text-xs font-bold transition-all", isAdminLogin ? "text-blue-400" : "text-bnb-accent")}>
                  Forgot Password?
                </Link>
              </div>
              <Button 
                onClick={loginWithEmail}
                isLoading={loading}
                className={clsx("w-full py-4", isAdminLogin ? "bg-blue-600 hover:bg-blue-700 text-white border-none" : "btn-primary")}
              >
                {isAdminLogin ? "Access Console" : "Sign In"}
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
