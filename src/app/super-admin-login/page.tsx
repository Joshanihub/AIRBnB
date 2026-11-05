'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import GatekeeperModal from '@/components/admin/GatekeeperModal';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:4000';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showGatekeeperModal, setShowGatekeeperModal] = useState(false);

  useEffect(() => {
    const gatekeeperToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('super_admin_gatekeeper='))
      ?.split('=')[1];

    if (!gatekeeperToken) setShowGatekeeperModal(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Authenticate with backend
      const response = await fetch(`${BACKEND_API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Super admin authentication failed');
      }

      const data = await response.json();
      const user = data.data?.user;
      const token = data.data?.token;

      if (!user || !token) {
        throw new Error('Invalid response from authentication server');
      }

      // Verify SUPER_ADMIN role
      const userRole = String(user.role || '').toUpperCase();
      if (userRole !== 'SUPER_ADMIN') {
        throw new Error(`Access denied. This login is for Super Admins only. Your role: ${userRole || 'unknown'}`);
      }

      // Store auth data (30 days expiry)
      const normalizedUser = { ...user, role: userRole };
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(normalizedUser));
      localStorage.setItem('bnb_token', token);
      localStorage.setItem('bnb_user', JSON.stringify(normalizedUser));

      document.cookie = `admin_token=${token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
      document.cookie = `admin_user=${JSON.stringify(normalizedUser)}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
      document.cookie = `bnb_token=${token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
      document.cookie = `bnb_user=${JSON.stringify(normalizedUser)}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;

      window.location.href = '/super-admin';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GatekeeperModal isOpen={showGatekeeperModal} onClose={() => setShowGatekeeperModal(false)} />
      <div className="min-h-screen bg-gradient-to-br from-bnb-dark via-bnb-dark/95 to-bnb-dark flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

        <div className="relative w-full max-w-md">
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden">
              <Shield className="w-12 h-12 text-bnb-cream relative z-10" />
            </div>
          </div>

          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream mb-3 tracking-tight">Super Admin</h1>
            <p className="text-bnb-silver/70 text-lg">Platform Administration Portal</p>
          </div>

          <div className="glass-panel rounded-3xl p-10 border border-bnb-silver/10 relative overflow-hidden">
            {error && (
              <div className="mb-6 p-4 bg-bnb-error-500/10 border border-bnb-error-500/30 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-bnb-error-400" />
                <span className="text-bnb-error-200 text-sm font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-bnb-silver/70 text-sm font-bold uppercase tracking-[0.2em] mb-3">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-bnb-silver/50" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="superadmin@example.com"
                    className="pl-12 bg-bnb-glass/20 border-bnb-silver/20 text-bnb-cream placeholder:text-bnb-silver/40"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-bnb-silver/70 text-sm font-bold uppercase tracking-[0.2em] mb-3">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-bnb-silver/50" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-12 bg-bnb-glass/20 border-bnb-silver/20 text-bnb-cream placeholder:text-bnb-silver/40"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                isLoading={loading}
                className="w-full bg-gradient-to-r from-bnb-accent to-bnb-primary-600 hover:from-bnb-primary-600 hover:to-bnb-primary-700 text-bnb-cream font-semibold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 text-lg"
              >
                Access Super Admin Portal
              </Button>
            </form>

            <div className="mt-8 text-center">
              <button
                onClick={() => router.push('/login')}
                className="text-bnb-silver/60 hover:text-bnb-cream text-sm transition-colors font-medium"
              >
                Back to regular login
              </button>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-bnb-silver/60 text-xs flex items-center justify-center gap-2 font-medium">
              <Shield className="w-4 h-4" />
              Secure admin access - Authorized personnel only
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

