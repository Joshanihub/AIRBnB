'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, Phone } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function HiddenAdminLoginPage() {
  const router = useRouter();
  const { login, user: currentAuthUser } = useAuth();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [method, setMethod] = useState<'phone' | 'email'>('email');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const otpRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null));
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI !== 'true') {
      router.push('/login');
      return;
    }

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

      const user = res.data.user;
      const normalizedRole = user.role.toLowerCase();

      // Only allow super_admin and host roles
      if (!['super_admin', 'host'].includes(normalizedRole)) {
        alert("Access Denied: This account does not have management privileges.");
        setLoading(false);
        return;
      }

      const normalizedUser = {
        ...user,
        role: normalizedRole as 'super_admin' | 'host'
      };

      login(res.data.accessToken, res.data.refreshToken, normalizedUser);

      if (normalizedUser.role === 'super_admin') {
        router.push('/super-admin');
      } else {
        router.push('/admin');
      }
    } catch (err: any) {
      alert('Invalid code');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) return;

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/v1/admin/auth/login', {
        email,
        password
      });

      if (res.data.requires2FA) {
        // Handle 2FA
        alert('2FA required. Please implement 2FA flow.');
        return;
      }

      const user = res.data.data.user;
      const token = res.data.data.token;

      // Normalize role
      const normalizedUser = {
        ...user,
        role: user.role.toLowerCase()
      };

      login(token, '', normalizedUser);

      if (normalizedUser.role === 'super_admin') {
        router.push('/super-admin');
      } else {
        router.push('/admin');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  if (process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI !== 'true') {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-gradient-to-br from-bnb-dark via-bnb-dark/95 to-bnb-dark">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-bnb-accent/3 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-bnb-accent/3 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-bnb-primary-600/2 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>
      
      <div className="w-full max-w-md glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden border border-bnb-silver/10">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
        </div>
        <div className="relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-bnb-accent text-[10px] font-bold uppercase tracking-widest mb-4">
              <ShieldCheck className="w-3 h-3" /> Hidden Admin Access
            </div>
            <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter mb-3">
              Admin Login
            </h1>
            <p className="text-sm text-bnb-silver/60">
              Restricted access for system administrators
            </p>
          </div>

          <div className="space-y-6">
            {/* Admin Login Method Toggle */}
            <div className="flex rounded-lg bg-bnb-silver/10 p-1">
              <div className="absolute inset-y-1 transition-all duration-300 ease-out"
                style={{
                  left: method === 'email' ? '50%' : '2px',
                  right: method === 'email' ? '2px' : '50%',
                }}
              >
                <div className="h-full bg-bnb-accent/20 rounded-md shadow-sm"></div>
              </div>
              <button
                onClick={() => { setMethod('phone'); setStep(1); }}
                className={cn(
                  "relative flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all z-10",
                  method === 'phone' ? "text-bnb-cream" : "text-bnb-silver/70"
                )}
              >
                <Phone className="w-4 h-4 mr-2 inline" />
                Phone
              </button>
              <button
                onClick={() => { setMethod('email'); setStep(1); }}
                className={cn(
                  "relative flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all z-10",
                  method === 'email' ? "text-bnb-cream" : "text-bnb-silver/70"
                )}
              >
                <Mail className="w-4 h-4 mr-2 inline" />
                Email
              </button>
            </div>

            {/* Phone Login */}
            <AnimatePresence mode="wait">
              {method === 'phone' && (
                <motion.div
                  key="phone-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  {step === 1 && (
                    <div className="space-y-4">
                      <Input
                        label="Phone Number"
                        type="tel"
                        placeholder="254 XXX XXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        leftIcon={Phone}
                      />
                      <Button onClick={handleRequestOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">
                        Get Code
                      </Button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="text-center space-y-1">
                        <p className="text-sm font-medium text-bnb-cream">Code sent to</p>
                        <p className="text-sm text-bnb-silver/70 font-mono">{phone}</p>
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
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
                                  otpRefs.current[idx - 1]?.focus();
                                }
                                if (e.key === 'Enter' && otp.join('').length === 6) {
                                  handleVerifyOtp();
                                }
                              }}
                              className="w-12 h-14 text-center text-lg font-bold rounded-lg border-2 border-bnb-silver/30 bg-bnb-dark/50 text-bnb-cream focus:border-bnb-accent focus:outline-none focus:ring-2 focus:ring-bnb-accent/50 transition-all duration-200"
                            />
                          </motion.div>
                        ))}
                      </div>
                      
                      <Button onClick={handleVerifyOtp} isLoading={loading} className="btn-primary w-full py-4 h-14">
                        Verify Code
                      </Button>
                      
                      <button
                        type="button"
                        onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }}
                        className="w-full text-sm text-bnb-silver/70 hover:text-bnb-accent transition-colors text-center"
                      >
                        ← Change number
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Email Login */}
              {method === 'email' && (
                <motion.div
                  key="email-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <Input
                    label="Admin Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftIcon={Mail}
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    leftIcon={Lock}
                  />
                  <Button
                    onClick={handleLogin}
                    isLoading={loading}
                    className="btn-primary w-full py-4 h-14"
                  >
                    Access Admin Panel
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Admin Credentials Display */}
            <div className="mt-6 p-4 bg-bnb-silver/5 rounded-lg border border-bnb-silver/20">
              <p className="text-xs text-bnb-silver/70 font-medium mb-2 text-center">Admin Test Credentials:</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-bnb-silver/60">Host Email:</span>
                  <span className="font-mono text-bnb-silver/80">host.dev@bnb.app</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver/60">Host Phone:</span>
                  <span className="font-mono text-bnb-silver/80">254722000002</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver/60">OTP Code:</span>
                  <span className="text-bnb-accent font-mono">123456</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-bnb-silver/60">Password:</span>
                  <span className="text-bnb-accent font-mono">Host@12345</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-bnb-silver/20 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-sm text-bnb-silver/60 hover:text-bnb-accent transition-colors font-medium"
            >
              Back to main login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
