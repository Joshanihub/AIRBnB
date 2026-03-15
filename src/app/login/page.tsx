'use client';

import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck, User as UserIcon, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Button, Input, Card, Badge } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';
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
  const { login: unifiedLogin, user: currentAuthUser, isLoading: authLoading } = useAuth();
  const { t } = useTranslation();

  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [recognizedUser, setRecognizedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [authError, setAuthError] = useState<{
    type: 'client_in_admin' | 'admin_in_client' | 'general' | null;
    message: string;
    userRole?: string;
  }>({ type: null, message: '' });

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const guestGoogleButtonRef = useRef<HTMLDivElement>(null);

  const redirectPath = searchParams?.get('redirect') || '/rooms';
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const superAdminEnabled = process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true';

  useEffect(() => {
    const adminModeRequested = searchParams?.get('admin') === 'true';
    setIsAdminLogin(adminModeRequested && superAdminEnabled);
  }, [searchParams, superAdminEnabled]);

  const handleLoginSuccess = useCallback(async (token: string, refreshToken: string, user: User) => {
    // For unified auth, we need to call the login function with email/password
    // Since we already have the token and user from the API, we'll store them directly
    try {
      // Store auth data directly since unified auth doesn't support token-based login
      localStorage.setItem('bnb_token', token);
      localStorage.setItem('bnb_user', encodeURIComponent(JSON.stringify(user)));
      localStorage.setItem('bnb_refresh_token', refreshToken || '');
      
      // Set cookies for middleware compatibility
      document.cookie = `bnb_token=${token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
      document.cookie = `bnb_user=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
      
      localStorage.removeItem('bnb_recognized_user');

      // Normalize role to lowercase for frontend consistency
      const normalizedUser = {
        ...user,
        role: user.role.toLowerCase() as 'client' | 'super_admin' | 'host'
      };

      // Strict Redirection Logic: Role-based routing
      if (normalizedUser.role === 'super_admin') {
        console.log('🎯 Super Admin detected, redirecting to /super-admin');
        window.location.href = '/super-admin';
      } else if (normalizedUser.role === 'host') {
        router.push('/admin');
      } else {
        router.push(redirectPath);
      }
    } catch (error) {
      console.error('Login success handling error:', error);
      setAuthError({
        type: 'general',
        message: 'Failed to complete login. Please try again.'
      });
    }
  }, [router, redirectPath]);

  // Google Sign In Initialization
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google && googleClientId) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: any) => {
          setLoading(true);
          // Clear any previous errors
          setAuthError({ type: null, message: '' });
          
          try {
            const res = await axios.post(`${apiBaseUrl}/auth/google/login`, {
              id_token: response.credential
            }, { withCredentials: true });

            const user = res.data.user;
            const normalizedRole = user.role.toLowerCase();

            // Apply access control logic
            if (!isAdminLogin && ['super_admin', 'host'].includes(normalizedRole)) {
              setAuthError({
                type: 'admin_in_client',
                message: `This account is a ${normalizedRole === 'super_admin' ? 'Super Admin' : 'Host'} account. Please switch to Property Manager login.`,
                userRole: normalizedRole
              });
              setLoading(false);
              return;
            }

            if (isAdminLogin && !['super_admin', 'host'].includes(normalizedRole)) {
              setAuthError({
                type: 'client_in_admin',
                message: `This account is a Client account. Please switch to Guest login.`,
                userRole: normalizedRole
              });
              setLoading(false);
              return;
            }

            localStorage.setItem('bnb_recognized_user', JSON.stringify(user));
            handleLoginSuccess(res.data.accessToken || res.data.token, res.data.refreshToken, user);
          } catch (error) {
            setAuthError({
              type: 'general',
              message: "Google authentication failed. Please try again."
            });
          } finally {
            setLoading(false);
          }
        },
      });

      // Render guest Google button
      if (guestGoogleButtonRef.current) {
        guestGoogleButtonRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(guestGoogleButtonRef.current, {
          theme: "outline",
          size: "large",
          width: guestGoogleButtonRef.current.offsetWidth,
          text: "continue_with",
          shape: "pill"
        });
      }

      // Render admin Google button
      if (googleButtonRef.current) {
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

    // Clear any previous errors
    setAuthError({ type: null, message: '' });

    setLoading(true);
    try {
      await axios.post(`${apiBaseUrl}/auth/phone/request-otp`, { phone: fullPhone });
      setStep(2);
    } catch (err: any) {
      setAuthError({
        type: 'general',
        message: err.response?.data?.message || 'Failed to send verification code. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleaned = phone.replace(/\D/g, '');
    const fullPhone = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.substring(1) : cleaned}`;
    const otpCode = otp.join('');

    // Clear any previous errors
    setAuthError({ type: null, message: '' });

    setLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/auth/phone/verify`, { phone: fullPhone, otp: otpCode }, { withCredentials: true });

      // Normalize role to lowercase for comparison
      const userRole = res.data.user.role.toLowerCase();

      // Prevent host/admin accounts from logging in via client login
      if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
        setAuthError({
          type: 'admin_in_client',
          message: `This account is a ${userRole === 'super_admin' ? 'Super Admin' : 'Host'} account. Please switch to Property Manager login.`,
          userRole
        });
        setLoading(false);
        return;
      }

      // If logging in through Admin Console but account is not super_admin or host
      if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
        setAuthError({
          type: 'client_in_admin',
          message: `This account is a Client account. Please switch to Guest login.`,
          userRole
        });
        setLoading(false);
        return;
      }

      handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
    } catch (err: any) {
      setAuthError({
        type: 'general',
        message: err.response?.data?.message || 'Invalid verification code. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async () => {
    if (!email || !password) return;
    
    // Clear any previous errors
    setAuthError({ type: null, message: '' });
    
    setLoading(true);
    try {
      const res = await axios.post(`${apiBaseUrl}/auth/login`, { email, password }, { withCredentials: true });

      // Normalize role to lowercase for comparison
      const userRole = res.data.user.role.toLowerCase();

      // Prevent host/admin accounts from logging in via client login
      if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
        setAuthError({
          type: 'admin_in_client',
          message: `This account is a ${userRole === 'super_admin' ? 'Super Admin' : 'Host'} account. Please switch to Property Manager login.`,
          userRole
        });
        setLoading(false);
        return;
      }

      // If logging in through Admin Console but account is not super_admin or host
      if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
        setAuthError({
          type: 'client_in_admin',
          message: `This account is a Client account. Please switch to Guest login.`,
          userRole
        });
        setLoading(false);
        return;
      }

      handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
    } catch (err: any) {
      setAuthError({
        type: 'general',
        message: err.response?.data?.message || 'Invalid credentials. Please try again.'
      });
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

          {/* Error Display */}
          {authError.type && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <Card className={cn(
                "p-4 border-l-4",
                authError.type === 'client_in_admin' && "border-l-blue-500 bg-blue-50/50",
                authError.type === 'admin_in_client' && "border-l-orange-500 bg-orange-50/50",
                authError.type === 'general' && "border-l-red-500 bg-red-50/50"
              )}>
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center",
                    authError.type === 'client_in_admin' && "bg-blue-500",
                    authError.type === 'admin_in_client' && "bg-orange-500", 
                    authError.type === 'general' && "bg-red-500"
                  )}>
                    {authError.type === 'client_in_admin' && (
                      <UserIcon className="w-3 h-3 text-white" />
                    )}
                    {authError.type === 'admin_in_client' && (
                      <ShieldCheck className="w-3 h-3 text-white" />
                    )}
                    {authError.type === 'general' && (
                      <AlertCircle className="w-3 h-3 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={cn(
                      "text-sm font-medium mb-1",
                      authError.type === 'client_in_admin' && "text-blue-800",
                      authError.type === 'admin_in_client' && "text-orange-800",
                      authError.type === 'general' && "text-red-800"
                    )}>
                      {authError.type === 'client_in_admin' && 'Wrong Login Mode'}
                      {authError.type === 'admin_in_client' && 'Wrong Login Mode'}
                      {authError.type === 'general' && 'Authentication Error'}
                    </p>
                    <p className={cn(
                      "text-sm",
                      authError.type === 'client_in_admin' && "text-blue-700",
                      authError.type === 'admin_in_client' && "text-orange-700",
                      authError.type === 'general' && "text-red-700"
                    )}>
                      {authError.message}
                    </p>
                    
                    {/* Action buttons for role mismatch */}
                    {(authError.type === 'client_in_admin' || authError.type === 'admin_in_client') && (
                      <div className="mt-3 flex gap-2">
                        <Button
                          onClick={() => {
                            setIsAdminLogin(authError.type === 'client_in_admin');
                            setAuthError({ type: null, message: '' });
                            setStep(1);
                            setPhone('');
                            setEmail('');
                            setPassword('');
                            setOtp(['', '', '', '', '', '']);
                            setMethod('phone');
                          }}
                          variant="primary"
                          size="sm"
                        >
                          Switch to {authError.type === 'client_in_admin' ? 'Guest' : 'Property Manager'} Login
                        </Button>
                        <Button
                          onClick={() => setAuthError({ type: null, message: '' })}
                          variant="ghost"
                          size="sm"
                        >
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {/* User Toggle */}
          <div className="flex rounded-lg bg-muted p-1 mb-6">
            <button
              onClick={() => {
                setIsAdminLogin(false);
                // Reset states when switching to guest
                setStep(1);
                setPhone('');
                setEmail('');
                setPassword('');
                setOtp(['', '', '', '', '', '']);
                setMethod('phone');
              }}
              className={cn(
                "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                !isAdminLogin && "bg-background text-foreground shadow-sm"
              )}
            >
              {t('login.guest_login')}
            </button>
            <button
              onClick={() => {
                setIsAdminLogin(true);
                // Reset states when switching to admin
                setStep(1);
                setPhone('');
                setEmail('');
                setPassword('');
                setOtp(['', '', '', '', '', '']);
                setMethod('phone');
              }}
              className={cn(
                "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                isAdminLogin && "bg-background text-foreground shadow-sm"
              )}
            >
              {t('login.property_manager_login')}
            </button>
          </div>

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

          {/* Admin Login Form */}
          {isAdminLogin && (
            <motion.div
              key="admin-form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Google Sign In for Admin */}
              <div className="relative">
                {/* Google's rendered button container - hidden until Google script loads */}
                <div 
                  ref={googleButtonRef} 
                  className="w-full flex justify-center absolute inset-0 z-10" 
                  style={{ opacity: 0 }}
                />
                
                {/* Always-visible Google button */}
                <button
                  type="button"
                  id="google-signin-btn-admin"
                  onClick={() => {
                    // If Google script loaded, it will handle the click via the rendered button
                    // Otherwise show configuration message
                    if (!googleClientId || googleClientId === 'your-google-client-id') {
                      alert('Google Sign-In requires configuration. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.');
                    } else if (!window.google) {
                      alert('Google Sign-In is loading. Please wait a moment and try again.');
                    }
                  }}
                  className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold py-3.5 px-4 rounded-full border border-gray-200 hover:bg-gray-50 transition-all duration-200 shadow-sm"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
                
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full z-20">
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

              {/* Admin Login Method Toggle */}
              <div className="flex rounded-lg bg-muted p-1">
                <div className="absolute inset-y-1 transition-all duration-300 ease-out"
                  style={{
                    left: method === 'email' ? '50%' : '2px',
                    right: method === 'email' ? '2px' : '50%',
                  }}
                >
                  <div className="h-full bg-primary rounded-md shadow-sm"></div>
                </div>
                <button
                  onClick={() => { 
                    setMethod('phone'); 
                    setStep(1); 
                    setOtp(['', '', '', '', '', '']);
                  }}
                  className={cn(
                    "relative flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all z-10",
                    method === 'phone' ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  <Phone className="w-4 h-4 mr-2 inline" />
                  {t('login.phone')}
                </button>
                <button
                  onClick={() => { 
                    setMethod('email'); 
                    setStep(1); 
                    setOtp(['', '', '', '', '', '']);
                  }}
                  className={cn(
                    "relative flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all z-10",
                    method === 'email' ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  <Mail className="w-4 h-4 mr-2 inline" />
                  {t('login.email')}
                </button>
              </div>

              {/* Admin Phone Login */}
              {method === 'phone' && (
                <div className="space-y-4">
                  {step === 1 && (
                    <motion.div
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
                      />
                      <Button onClick={handleRequestOtp} isLoading={loading} className="w-full" size="lg">
                        {t('login.get_code')}
                      </Button>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="text-center space-y-1">
                        <p className="text-sm font-medium">Code sent to</p>
                        <p className="text-sm text-muted-foreground font-mono">{phone}</p>
                      </div>
                      {/* 6-digit OTP boxes */}
                      <div className="flex justify-center gap-2">
                        {otp.map((digit, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: idx * 0.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <input
                              ref={(el) => { otpRefs.current[idx] = el; }}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                const newOtp = [...otp];
                                newOtp[idx] = val;
                                setOtp(newOtp);
                                if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
                                
                                // Auto-verify when all 6 digits are entered
                                if (newOtp.every(digit => digit !== '')) {
                                  // Small delay to ensure state is updated
                                  setTimeout(() => {
                                    // Use the newOtp value directly instead of relying on stale state
                                    if (newOtp.every(digit => digit !== '') && newOtp.join('').length === 6) {
                                      // Create a custom verification function that uses the current OTP
                                      const verifyWithCurrentOtp = async () => {
                                        const cleaned = phone.replace(/\D/g, '');
                                        const fullPhone = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.substring(1) : cleaned}`;
                                        const otpCode = newOtp.join('');

                                        // Clear any previous errors
                                        setAuthError({ type: null, message: '' });

                                        setLoading(true);
                                        try {
                                          const res = await axios.post(`${apiBaseUrl}/auth/phone/verify`, { phone: fullPhone, otp: otpCode }, { withCredentials: true });

                                          // Normalize role to lowercase for comparison
                                          const userRole = res.data.user.role.toLowerCase();

                                          // Prevent host/admin accounts from logging in via client login
                                          if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
                                            setAuthError({
                                              type: 'admin_in_client',
                                              message: `This account is a ${userRole === 'super_admin' ? 'Super Admin' : 'Host'} account. Please switch to Property Manager login.`,
                                              userRole
                                            });
                                            setLoading(false);
                                            return;
                                          }

                                          // If logging in through Admin Console but account is not super_admin or host
                                          if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
                                            setAuthError({
                                              type: 'client_in_admin',
                                              message: `This account is a Client account. Please switch to Guest login.`,
                                              userRole
                                            });
                                            setLoading(false);
                                            return;
                                          }

                                          handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
                                        } catch (err: any) {
                                          setAuthError({
                                            type: 'general',
                                            message: err.response?.data?.message || 'Invalid verification code. Please try again.'
                                          });
                                        } finally {
                                          setLoading(false);
                                        }
                                      };

                                      verifyWithCurrentOtp();
                                    }
                                  }, 200);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
                                  otpRefs.current[idx - 1]?.focus();
                                }
                                if (e.key === 'Enter' && otp.every(digit => digit !== '') && otp.join('').length === 6) {
                                  handleVerifyOtp();
                                }
                              }}
                              className="w-12 h-14 text-center text-lg font-bold rounded-lg border-2 border-white/20 bg-slate-900/80 text-white focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all duration-200 backdrop-blur-sm"
                              style={{ 
                                color: '#ffffff !important', 
                                backgroundColor: 'rgba(15, 23, 42, 0.9) !important',
                                WebkitTextFillColor: '#ffffff !important'
                              }}
                            />
                          </motion.div>
                        ))}
                      </div>
                      <Button onClick={handleVerifyOtp} isLoading={loading} className="w-full" size="lg">
                        {t('login.verify_code') || 'Verify Code'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }}
                        className="w-full text-sm text-muted-foreground hover:text-primary transition-colors text-center"
                      >
                        ← {t('login.change_number') || 'Change number'}
                      </button>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Admin Email Login */}
              {method === 'email' && (
                <div className="space-y-4">
                  <Input
                    label={t('login.email_address')}
                    type="email"
                    placeholder={t('login.email_placeholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={Mail}
                  />
                  <Input
                    label={t('login.password')}
                    type="password"
                    placeholder={t('login.password_placeholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    leftIcon={Lock}
                  />
                  <Button onClick={loginWithEmail} isLoading={loading} className="w-full" size="lg">
                    {t('login.access_admin_portal')}
                  </Button>
                </div>
              )}

              {/* Admin Credentials Display */}
              <div className="mt-6 p-4 bg-muted/50 rounded-lg border">
                <p className="text-xs text-muted-foreground font-medium mb-2 text-center">Admin Test Credentials:</p>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground/70">Host Email:</span>
                    <span className="font-mono">host.dev@bnb.app</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground/70">Host Phone:</span>
                    <span className="font-mono">254722000002</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground/70">Client Phone:</span>
                    <span className="font-mono">254711000001</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground/70">OTP Code:</span>
                    <span className="text-primary font-mono">123456</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground/70">Password:</span>
                    <span className="text-primary font-mono">Host@12345 / Client@12345</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Login Methods */}
          {!isAdminLogin && !recognizedUser && (
            <div className="space-y-6">
              {/* Google Sign In */}
              <div className="relative">
                <div ref={guestGoogleButtonRef} className="w-full" />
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
                  onClick={() => { 
                    setMethod('phone'); 
                    setStep(1); 
                    setOtp(['', '', '', '', '', '']);
                  }}
                  className={cn(
                    "flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all",
                    method === 'phone' && "bg-background text-foreground shadow-sm"
                  )}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {t('login.phone')}
                </button>
                <button
                  onClick={() => { 
                    setMethod('email'); 
                    setStep(1); 
                    setOtp(['', '', '', '', '', '']);
                  }}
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
                  {step === 1 && (
                    <motion.div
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

                  {step === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
                      <div className="text-center space-y-1">
                        <p className="text-sm font-medium">Code sent to</p>
                        <p className="text-sm text-muted-foreground font-mono">{phone}</p>
                      </div>
                      {/* 6-digit OTP boxes */}
                      <div className="flex justify-center gap-2">
                        {otp.map((digit, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: idx * 0.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <input
                              ref={(el) => { otpRefs.current[idx] = el; }}
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                const newOtp = [...otp];
                                newOtp[idx] = val;
                                setOtp(newOtp);
                                if (val && idx < 5) otpRefs.current[idx + 1]?.focus();
                                
                                // Auto-verify when all 6 digits are entered
                                if (newOtp.every(digit => digit !== '')) {
                                  // Small delay to ensure state is updated
                                  setTimeout(() => {
                                    // Use the newOtp value directly instead of relying on stale state
                                    if (newOtp.every(digit => digit !== '') && newOtp.join('').length === 6) {
                                      // Create a custom verification function that uses the current OTP
                                      const verifyWithCurrentOtp = async () => {
                                        const cleaned = phone.replace(/\D/g, '');
                                        const fullPhone = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.substring(1) : cleaned}`;
                                        const otpCode = newOtp.join('');

                                        // Clear any previous errors
                                        setAuthError({ type: null, message: '' });

                                        setLoading(true);
                                        try {
                                          const res = await axios.post(`${apiBaseUrl}/auth/phone/verify`, { phone: fullPhone, otp: otpCode }, { withCredentials: true });

                                          // Normalize role to lowercase for comparison
                                          const userRole = res.data.user.role.toLowerCase();

                                          // Prevent host/admin accounts from logging in via client login
                                          if (!isAdminLogin && ['super_admin', 'host'].includes(userRole)) {
                                            setAuthError({
                                              type: 'admin_in_client',
                                              message: `This account is a ${userRole === 'super_admin' ? 'Super Admin' : 'Host'} account. Please switch to Property Manager login.`,
                                              userRole
                                            });
                                            setLoading(false);
                                            return;
                                          }

                                          // If logging in through Admin Console but account is not super_admin or host
                                          if (isAdminLogin && !['super_admin', 'host'].includes(userRole)) {
                                            setAuthError({
                                              type: 'client_in_admin',
                                              message: `This account is a Client account. Please switch to Guest login.`,
                                              userRole
                                            });
                                            setLoading(false);
                                            return;
                                          }

                                          handleLoginSuccess(res.data.accessToken, res.data.refreshToken, res.data.user);
                                        } catch (err: any) {
                                          setAuthError({
                                            type: 'general',
                                            message: err.response?.data?.message || 'Invalid verification code. Please try again.'
                                          });
                                        } finally {
                                          setLoading(false);
                                        }
                                      };

                                      verifyWithCurrentOtp();
                                    }
                                  }, 200);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
                                  otpRefs.current[idx - 1]?.focus();
                                }
                                if (e.key === 'Enter' && otp.every(digit => digit !== '') && otp.join('').length === 6) {
                                  handleVerifyOtp();
                                }
                              }}
                              className="w-12 h-14 text-center text-lg font-bold rounded-lg border-2 border-white/20 bg-slate-900/80 text-white focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all duration-200 backdrop-blur-sm"
                              style={{ 
                                color: '#ffffff !important', 
                                backgroundColor: 'rgba(15, 23, 42, 0.9) !important',
                                WebkitTextFillColor: '#ffffff !important'
                              }}
                            />
                          </motion.div>
                        ))}
                      </div>
                      <Button onClick={handleVerifyOtp} isLoading={loading} className="w-full" size="lg">
                        {t('login.verify_code') || 'Verify Code'}
                      </Button>
                      <button
                        type="button"
                        onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }}
                        className="w-full text-sm text-muted-foreground hover:text-primary transition-colors text-center"
                      >
                        ← {t('login.change_number') || 'Change number'}
                      </button>
                    </motion.div>
                  )}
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
            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Secure</span>
              </div>
              <div className="w-1 h-1 bg-border rounded-full"></div>
              <div className="flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Private</span>
              </div>
              <div className="w-1 h-1 bg-border rounded-full"></div>
              <div className="flex items-center gap-1">
                <ChevronRight className="w-3 h-3" />
                <span>Fast</span>
              </div>
            </div>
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
