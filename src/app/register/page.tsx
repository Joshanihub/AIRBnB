'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User as UserIcon, Mail, Phone, Lock, ChevronRight, Building2, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { Card } from '@/components/ui';
import { Badge } from '@/components/ui';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';

declare global {
  interface Window {
    google: any;
  }
}

const formatGoogleAuthError = (error: unknown) => {
  const message = error instanceof Error ? error.message : '';

  if (
    message.includes('accounts.google.com') ||
    message.toLowerCase().includes('provider') ||
    message.toLowerCase().includes('issuer')
  ) {
    return 'Google sign-in is not enabled in Supabase Auth. Enable Authentication > Providers > Google in Supabase and add the Google OAuth Client ID and Client Secret.';
  }

  return message || 'Google authentication failed.';
};

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  });

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const completeSupabaseRegistration = useCallback(async () => {
    const user = await refreshUser();
    if (!user) {
      router.push('/login?registered=check-email');
      return;
    }

    if (user.role === 'super_admin') {
      router.push('/super-admin');
    } else if (user.role === 'host') {
      router.push('/admin');
    } else {
      router.push('/');
    }
  }, [refreshUser, router]);

  // Google Sign In Initialization
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google && googleClientId) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: any) => {
          setLoading(true);
          try {
            if (!isSupabaseConfigured()) {
              throw new Error('Supabase Auth is not configured.');
            }

            const supabase = createSupabaseBrowserClient();
            const { error } = await supabase.auth.signInWithIdToken({
              provider: 'google',
              token: response.credential,
            });

            if (error) throw error;
            await completeSupabaseRegistration();
          } catch (error) {
            alert(formatGoogleAuthError(error));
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
  }, [googleClientId, completeSupabaseRegistration]);

  const handleRegister = async () => {
    if (!formData.email || !formData.phone || !formData.password) {
      alert("Please fill in all required fields.");
      return;
    }
    if (!formData.firstName.trim()) {
      alert("Please enter your first name.");
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.');
      }

      const phone = formData.phone.startsWith('254') ? formData.phone : `254${formData.phone.startsWith('0') ? formData.phone.substring(1) : formData.phone}`;
      const name = `${formData.firstName} ${formData.lastName}`.trim();
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name,
            phone,
            requested_role: 'CLIENT',
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        await completeSupabaseRegistration();
      } else {
        alert('Account created. Check your email to confirm your account, then sign in.');
        router.push('/login?registered=check-email');
      }
    } catch (err: any) {
      alert(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-28 pb-10 bg-bnb-dark">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card variant="glass" className="relative overflow-hidden border border-bnb-silver/10 p-10 md:p-14">
          <div className="relative z-10">
            <div className="mb-10 text-center">
              <h1 className="mb-3 text-4xl font-bold tracking-tighter text-bnb-cream">
                {t('register.join_hearth')}
              </h1>
              <p className="text-sm text-bnb-silver/60">{t('register.start_journey')}</p>
            </div>

            <div className="relative mb-6">
              <div
                ref={googleButtonRef}
                className="absolute inset-0 z-10 flex w-full justify-center"
                style={{ opacity: 0 }}
              />
              <button
                type="button"
                onClick={() => {
                  if (!googleClientId || googleClientId === 'your-google-client-id') {
                    alert('Google Sign-In requires configuration. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.');
                  } else if (typeof window !== 'undefined' && !window.google) {
                    alert('Google Sign-In is loading. Please wait a moment and try again.');
                  }
                }}
                className="flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-3.5 font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] focus:ring-offset-2 focus:ring-offset-bnb-dark"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="var(--color-info)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="var(--color-success)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="var(--color-warning)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="var(--color-error)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {t('register.continue_with_google')}
              </button>

              {loading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center rounded-full bg-background/80">
                  <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary border-t-transparent" />
                </div>
              )}
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-bnb-silver/20" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-bnb-dark px-3 text-bnb-silver/60">{t('register.or_register_with_email')}</span>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label={t('register.first_name')}
                placeholder="John"
                leftIcon={UserIcon}
                value={formData.firstName}
                onChange={(event) => setFormData({ ...formData, firstName: event.target.value })}
                className="relative z-20"
                type="text"
              />
              <Input
                label={t('register.last_name')}
                placeholder="Doe"
                leftIcon={UserIcon}
                value={formData.lastName}
                onChange={(event) => setFormData({ ...formData, lastName: event.target.value })}
                className="relative z-20"
                type="text"
              />
            </div>

            <div className="space-y-6">
              <Input
                label="Email Address"
                placeholder="john@example.com"
                leftIcon={Mail}
                type="email"
                value={formData.email}
                onChange={(event) => setFormData({ ...formData, email: event.target.value })}
                className="relative z-20"
              />

              <div className="space-y-2">
                <label className="ml-1 block text-xs font-bold uppercase tracking-[0.2em] text-bnb-silver/60">
                  {t('register.phone_number')}
                </label>
                <div className="flex gap-3">
                  <div className="flex h-14 items-center justify-center rounded-2xl border border-bnb-silver/20 bg-bnb-glass px-4 font-bold text-bnb-cream">
                    +254
                  </div>
                  <div className="flex-1">
                    <Input
                      placeholder="712345678"
                      leftIcon={Phone}
                      type="tel"
                      value={formData.phone}
                      onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
                      variant="filled"
                      className="relative z-20"
                    />
                  </div>
                </div>
              </div>

              <Input
                label="Password"
                placeholder="••••••••"
                leftIcon={Lock}
                type="password"
                value={formData.password}
                onChange={(event) => setFormData({ ...formData, password: event.target.value })}
                className="relative z-20"
              />

              <Button
                onClick={handleRegister}
                isLoading={loading}
                variant="primary"
                className="relative z-20 flex h-16 w-full items-center justify-center gap-3 rounded-2xl py-4"
              >
                <span className="font-bold">{t('register.create_account')}</span>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            <div className="mt-10 space-y-3 border-t border-bnb-silver/20 pt-8 text-center">
              <p className="text-sm text-bnb-silver/60">
                {t('register.already_member')}{' '}
                <Link href="/login" className="font-bold text-bnb-accent transition-colors hover:text-bnb-primary-600">
                  {t('register.sign_in')}
                </Link>
              </p>
              <p className="text-xs text-bnb-silver/50">
                {t('login.are_you_property_manager')}{' '}
                <Link href="/admin/register" className="font-semibold text-bnb-accent/60 transition-colors hover:text-bnb-accent">
                  {t('register.register_here')}
                </Link>
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
