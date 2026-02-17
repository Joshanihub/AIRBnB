'use client';

import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck, User as UserIcon, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button, Input, Card, Badge } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { User } from '@/types';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [otp, setOtp] = useState(['', '', '', '', '']);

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
        alert("This account is for property managers. Please use admin login.");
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
        alert("This account is for property managers. Please use admin login.");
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
    // or just switch back to login method they used.
    setIsAdminLogin(['super_admin', 'host'].includes(recognizedUser.role));
    setRecognizedUser(null);
    setLoading(false);
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card variant="glass" className="p-8 space-y-6">
          {/* Admin Mode Indicator */}
          {isAdminLogin && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <Badge variant="primary" className="mb-4">
                <ShieldCheck className="w-4 h-4 mr-2" />
                {t('login.management_mode')}
              </Badge>
            </motion.div>
          )}

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {isAdminLogin ? t('login.manager_login') : t('login.welcome_back')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAdminLogin ? t('login.admin_access') : t('login.sign_in_description')}
            </p>
          </div>

          {/* User Toggle */}
          {!isAdminLogin && (
            <div className="flex rounded-lg bg-muted p-1 mb-6">
              <button
                onClick={() => setIsAdminLogin(false)}
                className={cn(
                  "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                  !isAdminLogin && "bg-background text-foreground shadow-sm"
                )}
              >
                {t('login.guest_login')}
              </button>
              <button
                onClick={() => setIsAdminLogin(true)}
                className={cn(
                  "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                  isAdminLogin && "bg-background text-foreground shadow-sm"
                )}
              >
                {t('login.property_manager_login')}
              </button>
            </div>
          )}

          {/* Recognized User */}
          {recognizedUser && !isAdminLogin && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6"
            >
              <Card variant="outlined" className="p-4 text-center">
                <div className="flex items-center justify-center mb-4">
                  <div className="relative">
                    <Image
                      src={recognizedUser.profile_picture_url || `https://ui-avatars.com/api/?name=${recognizedUser.name}`}
                      alt={recognizedUser.name}
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-full object-cover border-2 border-background"
                    />
                    <Badge variant="success" className="absolute -bottom-1 -right-1">
                      <ShieldCheck className="w-3 h-3" />
                    </Badge>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">{recognizedUser.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{recognizedUser.email}</p>
                <div className="space-y-3">
                  <Button onClick={handleContinueAs} variant="primary" className="w-full" size="lg">
                    Continue as {recognizedUser.name.split(' ')[0]}
                  </Button>
                  <Button onClick={() => setRecognizedUser(null)} variant="ghost" className="w-full" size="sm">
                    {t('login.use_another_account')}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Login Methods */}
          {!isAdminLogin && !recognizedUser && (
            <div className="space-y-6">
              {/* Google Sign In */}
              <div className="relative">
                <div ref={googleButtonRef} className="w-full" />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary border-t-transparent"></div>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-background px-2 text-muted-foreground">{t('login.or')}</span>
                </div>
              </div>

              {/* Method Toggle */}
              <div className="flex rounded-lg bg-muted p-1">
                <button
                  onClick={() => { setMethod('phone'); setStep(1); }}
                  className={cn(
                    "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                    method === 'phone' && "bg-background text-foreground shadow-sm"
                  )}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {t('login.phone')}
                </button>
                <button
                  onClick={() => { setMethod('email'); setStep(1); }}
                  className={cn(
                    "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                    method === 'email' && "bg-background text-foreground shadow-sm"
                  )}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  {t('login.email')}
                </button>
              </div>

              {/* Phone Login */}
              {method === 'phone' && (
                <motion.div
                  key="phone-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <Input
                    label={t('login.phone_number')}
                    type="tel"
                    placeholder="254 XXX XXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    leftIcon={Phone}
                    variant="filled"
                  />
                  <Button onClick={handleRequestOtp} isLoading={loading} className="w-full" size="lg">
                    {t('login.get_code')}
                  </Button>
                </motion.div>
              )}

              {/* Email Login */}
              {method === 'email' && (
                <motion.div
                  key="email-form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <Input
                    label={t('login.email_address')}
                    type="email"
                    placeholder={t('login.email_placeholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={Mail}
                    variant="filled"
                  />
                  <Input
                    label={t('login.password')}
                    type="password"
                    placeholder={t('login.password_placeholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    leftIcon={Lock}
                    variant="filled"
                  />
                  <Button onClick={loginWithEmail} isLoading={loading} className="w-full" size="lg">
                    {t('login.access_account')}
                  </Button>
                </motion.div>
              )}
            </div>
          )}

          {/* Sign Up Link */}
          <div className="mt-8 pt-6 border-t border-border flex flex-col gap-4">
            <p className="text-center text-sm text-muted-foreground">
              {t('login.dont_have_account')}{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                {t('login.sign_up')}
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}
