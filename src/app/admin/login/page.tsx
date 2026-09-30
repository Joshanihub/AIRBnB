'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If admin is already signed in, skip the form
  useEffect(() => {
    const check = async () => {
      if (!isSupabaseConfigured()) return;
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      if (!data.session) return;

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('supabase_auth_id', data.session.user.id)
        .single();

      const role = String(profile?.role || '').toLowerCase();
      const adminRoles = ['admin', 'host', 'staff', 'gatekeeper', 'super_admin'];
      if (adminRoles.includes(role)) {
        router.replace('/admin');
      }
    };
    check();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase Auth is not configured.');
      }

      const supabase = createSupabaseBrowserClient();

      // Step 1: Sign in with Supabase
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError || !data.session) {
        throw signInError || new Error('Admin sign-in failed');
      }

      // Step 2: Fetch user profile from database
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('supabase_auth_id', data.user.id)
        .single();

      if (profileError) throw profileError;

      // Step 3: Verify user has admin-level role
      const userRole = String(profile?.role || '').toLowerCase();
      const validAdminRoles = ['admin', 'host', 'staff', 'gatekeeper', 'super_admin'];

      if (!validAdminRoles.includes(userRole)) {
        throw new Error(`Access denied. This login is for admins only. Your role: ${userRole || 'unknown'}`);
      }

      // Step 4: Normalize user object
      const normalizedUser = {
        ...profile,
        role: userRole,
      };

      // Step 5: Store to localStorage
      localStorage.setItem('admin_token', data.session.access_token);
      localStorage.setItem('admin_user', JSON.stringify(normalizedUser));

      // Step 6: Hard redirect to admin dashboard
      window.location.href = '/admin';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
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
              Admin Portal
            </h1>
            <p className="text-sm text-muted-foreground">
              Property Management Dashboard
            </p>
          </div>

          {error && (
            <Card className="p-4 border-l-4 border-l-red-500 bg-red-50/50">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-error">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <p className="text-sm text-slate-800">{error}</p>
              </div>
            </Card>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={Mail}
              variant="filled"
              autoComplete="email"
              required
              disabled={loading}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={Lock}
              variant="filled"
              autoComplete="current-password"
              required
              disabled={loading}
            />
            <Button type="submit" isLoading={loading} className="w-full" size="lg">
              Sign In to Admin Portal
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link href="/admin/register" className="font-medium text-primary hover:underline">
                Register as property manager
              </Link>
            </p>
            <p className="text-center text-xs text-muted-foreground">
              Looking for guest account?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign in as guest
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
