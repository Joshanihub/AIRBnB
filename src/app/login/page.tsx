'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';
import { clearLegacyAuthStorage } from '@/lib/supabase-session';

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
      // Sign out of Supabase immediately — do not leave a ghost session
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      clearLegacyAuthStorage();
      localStorage.removeItem('bnb_user');
      throw new Error(
        'This account has management access. Please sign in at /admin/login instead.',
      );
    }

    router.push(redirectPath);
  }, [redirectPath, refreshUser, router]);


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
