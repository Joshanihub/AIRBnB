'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/useUnifiedAuth';

export default function HiddenAdminLoginPage() {
  const router = useRouter();
  const { login, user: currentAuthUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI !== 'true') {
      router.push('/login');
      return;
    }

    if (currentAuthUser?.role === 'super_admin') {
      router.push('/super-admin');
    } else if (currentAuthUser?.role === 'host' || currentAuthUser?.role === 'admin') {
      router.push('/admin');
    } else if (currentAuthUser) {
      router.push('/rooms');
    }
  }, [currentAuthUser, router]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError('');

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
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

      <div className="w-full max-w-md glass-panel rounded-[32px] p-10 md:p-12 relative overflow-hidden border border-bnb-silver/10">
        <div className="relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-bnb-accent text-[10px] font-bold uppercase tracking-widest mb-4">
              <ShieldCheck className="w-3 h-3" /> Hidden Admin Access
            </div>
            <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter mb-3">Admin Login</h1>
            <p className="text-sm text-bnb-silver/60">Restricted access for system administrators</p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-bnb-error-500/30 bg-bnb-error-500/10 px-4 py-3 text-sm text-bnb-error-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              leftIcon={Mail}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              leftIcon={Lock}
              autoComplete="current-password"
              required
            />
            <Button type="submit" isLoading={loading} className="btn-primary w-full py-4 h-14">
              Access Admin Panel
            </Button>
          </form>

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
