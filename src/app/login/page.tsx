'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck, User as UserIcon, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { User } from '@/types';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user: currentAuthUser, isLoading: authLoading } = useAuth();

  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(searchParams.get('admin') === 'true');
  const [recognizedUser, setRecognizedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const redirectPath = searchParams.get('redirect') || '/rooms';

  // Smart Behavior: Redirect if already logged in
  useEffect(() => {
    if (currentAuthUser && !authLoading) {
      router.replace(redirectPath);
    }
  }, [currentAuthUser, authLoading, router, redirectPath]);

  useEffect(() => {
    const savedUser = localStorage.getItem('bnb_recognized_google_user');
    if (savedUser) {
      setRecognizedUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLoginSuccess = useCallback((token: string, user: User) => {
    login(token, user);
    router.push(isAdminLogin ? '/admin' : redirectPath);
  }, [login, router, isAdminLogin, redirectPath]);

  const normalizePhone = (input: string) => {
    let cleaned = input.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (cleaned.startsWith('254')) return cleaned;
    return `254${cleaned}`;
  };

  const handleRequestOtp = async () => {
    const fullPhone = normalizePhone(phone);
    if (!fullPhone) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/v1/auth/phone/request-otp', { phone: fullPhone });
      if (res.status === 200) {
        setStep(2);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const fullPhone = normalizePhone(phone);
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/v1/auth/phone/verify', { phone: fullPhone, otp: otpCode }, { withCredentials: true });
      handleLoginSuccess(res.data.accessToken, res.data.user);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Invalid verification code');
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

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(async () => {
      try {
        const mockGoogleData = {
          google_id: "google_12345",
          email: recognizedUser?.email || "user@gmail.com",
          name: recognizedUser?.name || "John Doe",
          profile_picture_url: "https://ui-avatars.com/api/?name=John+Doe"
        };
        const res = await axios.post('http://localhost:5000/api/v1/auth/google/login', mockGoogleData, { withCredentials: true });
        localStorage.setItem('bnb_recognized_google_user', JSON.stringify(res.data.user));
        handleLoginSuccess(res.data.accessToken, res.data.user);
      } catch (e) {
        alert("Google sign in failed");
      } finally {
        setLoading(false);
      }
    }, 800);
  };

  const loginWithEmail = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/v1/auth/login', { email, password }, { withCredentials: true });
      if (isAdminLogin && res.data.user.role !== 'admin') {
        alert("Unauthorized: Admin access only.");
        setLoading(false);
        return;
      }
      handleLoginSuccess(res.data.accessToken, res.data.user);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-lg glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">

        <div className="relative z-10">
          <div className="text-center mb-10">
            {isAdminLogin && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-3 h-3" /> Management Mode
              </div>
            )}
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">
              {isAdminLogin ? "Sign in" : "Sign in to continue"}
            </h1>
          </div>

          {recognizedUser ? (
            <div className="space-y-6 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full border-4 border-bnb-accent overflow-hidden mb-4 shadow-2xl">
                  <img src={recognizedUser.profile_picture_url} alt={recognizedUser.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="text-xl font-bold text-bnb-cream mb-1">Log in as {recognizedUser.name.split(' ')[0]}</h3>
                <p className="text-xs text-bnb-silver/40 font-medium mb-6 uppercase tracking-widest">{recognizedUser.email}</p>
                <Button onClick={handleGoogleLogin} isLoading={loading} className="btn-primary w-full py-4 rounded-2xl h-14">
                  Continue with Google
                </Button>
                <button
                  onClick={() => setRecognizedUser(null)}
                  className="mt-4 text-xs font-bold text-bnb-silver/40 hover:text-bnb-accent uppercase tracking-widest transition-colors"
                >
                  Use another account
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-10">
                <button onClick={handleGoogleLogin} className="w-full flex items-center justify-center gap-4 bg-white py-4 rounded-2xl text-bnb-dark font-bold hover:bg-bnb-cream transition-all shadow-xl">
                  <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="Google" />
                  Continue with Google
                </button>
                <div className="relative flex items-center py-4">
                  <div className="flex-grow border-t border-white/5"></div>
                  <span className="flex-shrink mx-4 text-bnb-silver/20 text-[10px] font-bold uppercase tracking-widest">or</span>
                  <div className="flex-grow border-t border-white/5"></div>
                </div>
              </div>

              <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
                <button onClick={() => { setMethod('phone'); setStep(1); }} className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", method === 'phone' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>Phone</button>
                <button onClick={() => { setMethod('email'); setStep(1); }} className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", method === 'email' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>Email</button>
              </div>

              {method === 'phone' ? (
                <div className="space-y-6">
                  {step === 1 ? (
                    <>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Phone number</label>
                        <div className="flex gap-3">
                          <div className="bg-white/5 px-4 h-14 flex items-center justify-center rounded-2xl border border-white/10 font-bold text-bnb-cream">+254</div>
                          <div className="flex-1"><Input type="tel" placeholder="712345678" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                        </div>
                      </div>
                      <Button onClick={handleRequestOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">Continue</Button>
                    </>
                  ) : (
                    <>
                      <div className="space-y-4">
                        <p className="text-center text-bnb-silver/60 text-sm">Enter the code we sent to +254 {phone}</p>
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
                      </div>
                      <Button onClick={handleVerifyOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">Continue</Button>
                      <button onClick={() => setStep(1)} className="w-full text-center text-bnb-silver/60 text-sm hover:text-bnb-accent">Change phone number</button>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} icon={Mail} />
                  <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} icon={Lock} />
                  <Button onClick={loginWithEmail} isLoading={loading} className="btn-primary w-full py-4 h-14">Log in</Button>
                </div>
              )}
            </>
          )}

          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col gap-4">
            <button onClick={() => setIsAdminLogin(!isAdminLogin)} className="text-sm font-bold text-bnb-silver/60 hover:text-bnb-cream">
              {isAdminLogin ? "Log in as a guest" : "Log in as a property manager"}
            </button>
            <p className="text-sm text-bnb-silver/60 text-center">
              Don't have an account? <Link href="/register" className="text-bnb-accent font-bold">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
