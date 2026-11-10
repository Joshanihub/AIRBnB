'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import apiClient from '@/lib/api-client';
import { colors } from '@/styles/tokens';

declare global {
  interface Window {
    google: any;
  }
}


function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user: currentAuthUser, isLoading: authLoading, login, refreshUser } = useAuth();
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<{
    type: 'general' | null;
    message: string;
  }>({ type: null, message: '' });

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const redirectPath = searchParams?.get('redirect') || '/rooms';

  // Auto-redirect guest users after login
  useEffect(() => {
    if (authLoading || loading) {
      return;
    }

    if (currentAuthUser && !['admin', 'host', 'staff', 'gatekeeper', 'super_admin'].includes(currentAuthUser.role)) {
      router.push('/rooms');
    }
  }, [currentAuthUser, authLoading, loading, router]);

  const routeAfterLogin = useCallback(async () => {
    const user = await refreshUser();
    if (!user) throw new Error('Could not load your account profile.');

    const managementRoles = ['admin', 'host', 'staff', 'gatekeeper', 'super_admin'];
    if (managementRoles.includes(user.role)) {
      // Management roles should use dedicated portals
      throw new Error(
        'This account has management access. Please sign in at /admin/login instead.',
      );
    }

    router.push(redirectPath);
  }, [redirectPath, refreshUser, router]);

  // Google Sign In Initialization
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google && googleClientId) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: any) => {
          setLoading(true);
          setAuthError({ type: null, message: '' });
          try {
            // Exchange Google ID token for backend JWT token
            await apiClient.googleLogin(response.credential);
            await routeAfterLogin();
          } catch (error) {
            setAuthError({
              type: 'general',
              message: error instanceof Error ? error.message : 'Google authentication failed.',
            });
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
          text: "signin_with",
          shape: "pill"
        });
      }
    }
  }, [googleClientId, routeAfterLogin]);


  const loginWithEmail = async () => {
    if (!email || !password) return;

    setAuthError({ type: null, message: '' });
    setLoading(true);

    try {
      await login(email, password);
      await routeAfterLogin();
    } catch (err) {
      setAuthError({
        type: 'general',
        message: err instanceof Error ? err.message : 'Invalid credentials. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card variant="glass" className="p-8 space-y-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {t('login.welcome_back')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('login.sign_in_description')}
            </p>
          </div>

          {authError.type && (
            <Card
              className={cn(
                'p-4 border-l-4 border-l-red-500 bg-red-50/50',
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-error">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <p className="text-sm text-slate-800">{authError.message}</p>
              </div>
            </Card>
          )}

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
                  setAuthError({
                    type: 'general',
                    message: 'Google Sign-In requires configuration. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.',
                  });
                } else if (typeof window !== 'undefined' && !window.google) {
                  setAuthError({
                    type: 'general',
                    message: 'Google Sign-In is loading. Please wait a moment and try again.',
                  });
                }
              }}
              className="flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-3.5 font-semibold text-gray-900 shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill={colors.brand.primary} d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill={colors.semantic.success} d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill={colors.semantic.warning} d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill={colors.semantic.error} d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {t('login.continue_with_google')}
            </button>

            {loading && (
              <div className="absolute inset-0 z-50 flex items-center justify-center rounded-full bg-background/80">
                <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary border-t-transparent" />
              </div>
            )}
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-slate-900 px-3 text-muted-foreground">{t('login.or_sign_in_with_email')}</span>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); loginWithEmail(); }} className="space-y-4">
            <Input
              label={t('login.email_address')}
              type="email"
              placeholder={t('login.email_placeholder')}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              leftIcon={Mail}
              variant="filled"
              autoComplete="email"
            />
            <Input
              label={t('login.password')}
              type="password"
              placeholder={t('login.password_placeholder')}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              leftIcon={Lock}
              variant="filled"
              autoComplete="current-password"
            />
            <Button onClick={loginWithEmail} isLoading={loading} className="w-full" size="lg">
              {t('login.access_account')}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-border flex flex-col gap-4">
            <p className="text-center text-sm text-muted-foreground">
              {t('login.dont_have_account')}{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                {t('login.sign_up')}
              </Link>
            </p>
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-2">{t('login.are_you_property_manager')}</p>
              <Link href="/admin/login" className="font-medium text-bnb-accent hover:text-bnb-accent/80 text-sm">
                {t('login.access_admin_portal')}
              </Link>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginPageContent />
    </Suspense>
  );
}
