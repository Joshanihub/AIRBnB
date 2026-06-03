'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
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
    return 'Google sign-in is not enabled in Supabase Auth.';
  }

  return message || 'Google authentication failed. Please try again.';
};

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user: currentAuthUser, isLoading: authLoading, login, refreshUser } = useAuth();
  const { t } = useTranslation();

  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<{
    type: 'client_in_admin' | 'admin_in_client' | 'general' | null;
    message: string;
    userRole?: string;
  }>({ type: null, message: '' });

  const redirectPath = searchParams?.get('redirect') || '/rooms';
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const superAdminEnabled = process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN === 'true';

  useEffect(() => {
    setIsAdminLogin(searchParams?.get('admin') === 'true' && superAdminEnabled);
  }, [searchParams, superAdminEnabled]);

  useEffect(() => {
    if (!currentAuthUser) return;

    if (currentAuthUser.role === 'super_admin') {
      router.push('/super-admin');
    } else if (currentAuthUser.role === 'host' || currentAuthUser.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/rooms');
    }
  }, [currentAuthUser, router]);

  const routeAfterLogin = useCallback(
    async (adminMode = isAdminLogin) => {
      const user = await refreshUser();
      if (!user) throw new Error('Could not load your account profile.');

      if (!adminMode && ['super_admin', 'host', 'admin'].includes(user.role)) {
        setAuthError({
          type: 'admin_in_client',
          message: 'This account has management access. Please switch to Property Manager login.',
          userRole: user.role,
        });
        return;
      }

      if (adminMode && !['super_admin', 'host', 'admin'].includes(user.role)) {
        setAuthError({
          type: 'client_in_admin',
          message: 'This account is a guest account. Please switch to Guest login.',
          userRole: user.role,
        });
        return;
      }

      if (user.role === 'super_admin') {
        router.push('/super-admin');
      } else if (user.role === 'host' || user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push(redirectPath);
      }
    },
    [isAdminLogin, redirectPath, refreshUser, router],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.google || !googleClientId) return;

    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async (response: any) => {
        setLoading(true);
        setAuthError({ type: null, message: '' });

        try {
          if (!isSupabaseConfigured()) throw new Error('Supabase Auth is not configured.');

          const supabase = createSupabaseBrowserClient();
          const { error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: response.credential,
          });

          if (error) throw error;
          await routeAfterLogin();
        } catch (error) {
          setAuthError({ type: 'general', message: formatGoogleAuthError(error) });
        } finally {
          setLoading(false);
        }
      },
    });

    const button = document.getElementById('supabase-google-login');
    if (button) {
      button.innerHTML = '';
      window.google.accounts.id.renderButton(button, {
        theme: 'outline',
        size: 'large',
        width: button.offsetWidth,
        text: 'continue_with',
        shape: 'pill',
      });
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
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {isAdminLogin ? t('login.manager_login') : t('login.welcome_back')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAdminLogin ? t('login.admin_access') : t('login.sign_in_description')}
            </p>
          </div>

          {authError.type && (
            <Card
              className={cn(
                'p-4 border-l-4',
                authError.type === 'client_in_admin' && 'border-l-blue-500 bg-blue-50/50',
                authError.type === 'admin_in_client' && 'border-l-orange-500 bg-orange-50/50',
                authError.type === 'general' && 'border-l-red-500 bg-red-50/50',
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center',
                    authError.type === 'client_in_admin' && 'bg-blue-500',
                    authError.type === 'admin_in_client' && 'bg-orange-500',
                    authError.type === 'general' && 'bg-red-500',
                  )}
                >
                  {authError.type === 'general' ? (
                    <AlertCircle className="w-3 h-3 text-white" />
                  ) : authError.type === 'client_in_admin' ? (
                    <UserIcon className="w-3 h-3 text-white" />
                  ) : (
                    <ShieldCheck className="w-3 h-3 text-white" />
                  )}
                </div>
                <p className="text-sm text-slate-800">{authError.message}</p>
              </div>
            </Card>
          )}

          <div className="flex rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                setIsAdminLogin(false);
                setAuthError({ type: null, message: '' });
              }}
              className={cn('flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all', !isAdminLogin && 'bg-background text-foreground shadow-sm')}
            >
              {t('login.guest_login')}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdminLogin(true);
                setAuthError({ type: null, message: '' });
              }}
              className={cn('flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all', isAdminLogin && 'bg-background text-foreground shadow-sm')}
            >
              {t('login.property_manager_login')}
            </button>
          </div>

          {googleClientId && <div id="supabase-google-login" className="w-full min-h-10" />}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-background px-2 text-muted-foreground">{t('login.or')}</span>
            </div>
          </div>

          <div className="space-y-4">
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
              {isAdminLogin ? t('login.access_admin_portal') : t('login.access_account')}
            </Button>
          </div>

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
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginPageContent />
    </Suspense>
  );
}
