'use client';

import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck, User as UserIcon, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { User } from '@/types';
import axios from 'axios';

declare global {
  interface Window {
    google: any;
  }
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user: currentAuthUser, isLoading: authLoading } = useAuth();
  const { t } = useTranslation();

  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [recognizedUser, setRecognizedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const redirectPath = searchParams?.get('redirect') || '/rooms';
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const superAdminEnabled = process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true';

  useEffect(() => {
    const adminModeRequested = searchParams?.get('admin') === 'true';
    setIsAdminLogin(adminModeRequested && superAdminEnabled);
  }, [searchParams, superAdminEnabled]);

  const handleLoginSuccess = useCallback((token: string, refreshToken: string, user: User) => {
    // Normalize role to lowercase for frontend consistency
    const normalizedUser = {
      ...user,
      role: user.role.toLowerCase() as 'client' | 'super_admin' | 'host'
    };

    login(token, refreshToken, normalizedUser);
    localStorage.removeItem('bnb_recognized_user');

    // Set cookies for middleware compatibility
    document.cookie = `bnb_token=${token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
    document.cookie = `bnb_user=${encodeURIComponent(JSON.stringify(normalizedUser))}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;

    // Strict Redirection Logic: Role-based routing
    if (normalizedUser.role === 'super_admin') {
      console.log('🎯 Super Admin detected, redirecting to /super-admin');
      window.location.href = '/super-admin';
    } else if (normalizedUser.role === 'host') {
      router.push('/admin');
    } else {
      router.push(redirectPath);
    }
  }, [login, router, redirectPath]);

  // Google Sign In Initialization
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google && !isAdminLogin && googleClientId) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: any) => {
          setLoading(true);
          try {
            const res = await axios.post(`${apiBaseUrl}/auth/google/login`, {
              id_token: response.credential
            }, { withCredentials: true });

            const user = res.data.user;
            localStorage.setItem('bnb_recognized_user', JSON.stringify(user));
            handleLoginSuccess(res.data.accessToken || res.data.token, res.data.refreshToken, user);
          } catch (error) {
            alert("Google authentication failed.");
          } finally {
            setLoading(false);
          }
        },
      });

      if (googleButtonRef.current) {
        // Clear any existing content
        googleButtonRef.current.innerHTML = '';
        
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          theme: "outline",
          size: "large",
          width: googleButtonRef.current.offsetWidth,
          text: "continue_with",
          shape: "pill"
        });
      }
    }
  }, [handleLoginSuccess, isAdminLogin, googleClientId, apiBaseUrl]);

  useEffect(() => {
    const savedUser = localStorage.getItem('bnb_recognized_user');
    if (savedUser) {
      setRecognizedUser(JSON.parse(savedUser));
    }
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (currentAuthUser) {
      if (currentAuthUser.role === 'super_admin') {
        router.push('/super-admin');
      } else if (currentAuthUser.role === 'host') {
        router.push('/admin');
      } else {
        router.push('/rooms');
      }
    }
  }, [currentAuthUser, router]);

  // Hidden admin login trigger
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.altKey && event.key === '4') {
        event.preventDefault();
        if (superAdminEnabled) {
          router.push('/super-admin-login');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, superAdminEnabled]);

  const handleRequestOtp = async () => {
    const cleaned = phone.replace(/\D/g, '');
    const fullPhone = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.substring(1) : cleaned}`;

    setLoading(true);
    try {
      await axios.post(`${apiBaseUrl}/auth/phone/request-otp`, { phone: fullPhone });
      setStep(2);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleaned = phone.replace(/\D/g, '');
    const fullPhone = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.substring(1) : cleaned}`;
    const otpCode = otp.join('');

    setLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/auth/phone/verify`, { phone: fullPhone, otp: otpCode }, { withCredentials: true });

      // Normalize role to lowercase for comparison
      const userRole = res.data.user.role.toLowerCase();

      // Prevent host/admin accounts from logging in via client login
      if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
        alert("This account is for property managers. Please use the admin login.");
        setLoading(false);
        return;
      }

      // If logging in through Admin Console but account is not super_admin or host
      if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
        alert("Access Denied: This account does not have management privileges.");
        setLoading(false);
        return;
      }

      handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
    } catch (err: any) {
      alert('Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/auth/login`, { email, password }, { withCredentials: true });

      // Normalize role to lowercase for comparison
      const userRole = res.data.user.role.toLowerCase();

      // Prevent host/admin accounts from logging in via client login
      if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
        alert("This account is for property managers. Please use the admin login.");
        setLoading(false);
        return;
      }

      // If logging in through Admin Console but account is not super_admin or host
      if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
        alert("Access Denied: This account does not have management privileges.");
        setLoading(false);
        return;
      }

      handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueAs = async () => {
    if (!recognizedUser) return;
    setLoading(true);
    // Logic to resume session would go here, for now we prompt for re-auth if token is missing
    // or just switch back to the login method they used.
    setIsAdminLogin(['super_admin', 'host'].includes(recognizedUser.role));
    setRecognizedUser(null);
    setLoading(false);
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-lg glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">

        <div className="relative z-10">
          <div className="text-center mb-10">
            {isAdminLogin && (
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-[10px] font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-3 h-3" /> {t('login.management_mode')}
              </div>
            )}
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">
              {isAdminLogin ? t('login.manager_login') : t('login.sign_in_to_continue')}
            </h1>
            <p className="text-sm text-bnb-silver/60 mb-6">
              {t('login.are_you_property_manager')}
            </p>
            <div className="flex p-1 bg-white/5 rounded-2xl mb-6 border border-white/5">
              <button onClick={() => setIsAdminLogin(false)} className={clsx("flex-1 py-2 text-xs font-bold rounded-xl transition-all", !isAdminLogin ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>
                {t('login.guest_login')}
              </button>
              <button onClick={() => setIsAdminLogin(true)} className={clsx("flex-1 py-2 text-xs font-bold rounded-xl transition-all", isAdminLogin ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>
                {t('login.property_manager_login')}
              </button>
            </div>
          </div>

          {recognizedUser && !isAdminLogin && (
            <div className="mb-8 p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full border-4 border-bnb-accent overflow-hidden mb-4 shadow-2xl">
                <Image src={recognizedUser.profile_picture_url || `https://ui-avatars.com/api/?name=${recognizedUser.name}`} alt={recognizedUser.name} width={80} height={80} className="w-full h-full object-cover" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-1">{recognizedUser.name}</h3>
              <p className="text-xs text-bnb-silver/40 font-bold uppercase tracking-widest mb-6">{recognizedUser.email}</p>
              <Button onClick={handleContinueAs} isLoading={loading} className="btn-primary w-full py-4 h-14">
                Continue as {recognizedUser.name.split(' ')[0]}
              </Button>
              <button onClick={() => setRecognizedUser(null)} className="mt-4 text-[10px] font-bold text-bnb-silver/20 hover:text-bnb-accent uppercase tracking-widest transition-colors">{t('login.use_another_account')}</button>
            </div>
          )}

          {!isAdminLogin && !recognizedUser && (
            <div className="space-y-6 mb-10">
              <div className="google-signin-container" ref={googleButtonRef}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-gray-500 text-sm">{t('login.loading_google_signin')}</div>
                </div>
              </div>
              <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-white/5"></div>
                <span className="flex-shrink mx-4 text-bnb-silver/20 text-[10px] font-bold uppercase tracking-widest">{t('login.or')}</span>
                <div className="flex-grow border-t border-white/5"></div>
              </div>
            </div>
          )}

          <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
            <button onClick={() => { setMethod('phone'); setStep(1); }} className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", method === 'phone' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>Phone</button>
            <button onClick={() => { setMethod('email'); setStep(1); }} className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", method === 'email' ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}>Email</button>
          </div>

          {method === 'phone' ? (
            <div className="space-y-6">
              {step === 1 ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">{t('login.phone_number')}</label>
                    <div className="flex gap-3">
                      <div className="bg-white/5 px-4 h-14 flex items-center justify-center rounded-2xl border border-white/10 font-bold text-bnb-cream">+254</div>
                      <div className="flex-1"><Input type="tel" placeholder="712345678" value={phone} onChange={(e) => setPhone(e.target.value)} icon={Phone} /></div>
                    </div>
                  </div>
                  <Button onClick={handleRequestOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">{t('login.get_code')}</Button>
                </>
              ) : (
                <>
                  <div className="flex justify-between gap-2 mb-6">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => { otpRefs.current[i] = el; }}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.length > 1) return;
                          const newOtp = [...otp];
                          newOtp[i] = val;
                          setOtp(newOtp);
                          if (val && i < 5) otpRefs.current[i + 1]?.focus();
                        }}
                        className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-bnb-cream font-bold text-xl focus:border-bnb-accent outline-none"
                      />
                    ))}
                  </div>
                  <Button onClick={handleVerifyOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">{t('login.verify_and_sign_in')}</Button>
                  <button onClick={() => setStep(1)} className="w-full text-center text-bnb-silver/40 text-xs mt-4">{t('login.change_phone_number')}</button>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <Input label={t('login.email_address')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} icon={Mail} />
              <Input label={t('login.password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)} icon={Lock} />
              <Button onClick={loginWithEmail} isLoading={loading} className="btn-primary w-full py-4 h-14">{t('login.access_account')}</Button>
            </div>
          )}

          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col gap-4">
            <p className="text-sm text-bnb-silver/60 text-center">
              {t('login.dont_have_account')} <Link href="/register" className="text-bnb-accent font-bold">{t('login.sign_up')}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">
        Loading login...
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}
