'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, Key, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:4000';

export function SuperAdminGatekeeper() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGatekeeperAuth = async (e: React.FormEvent) => {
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
        throw new Error(errorData.error || 'Gatekeeper authentication failed');
      }

      const data = await response.json();
      const user = data.data?.user;
      const token = data.data?.token;

      if (!user || !token) {
        throw new Error('Invalid response from authentication server');
      }

      // Verify GATEKEEPER role
      const userRole = String(user.role || '').toUpperCase();
      if (userRole !== 'GATEKEEPER') {
        throw new Error('This account is not authorized for gatekeeper access.');
      }

      // Set gatekeeper session cookie (1 hour expiry)
      document.cookie = `super_admin_gatekeeper=${token}; path=/; max-age=${60 * 60}; SameSite=lax; secure`;

      router.push('/super-admin-login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid gatekeeper credentials');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

      <div className="relative w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <Key className="w-10 h-10 text-white" />
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Gatekeeper Access</h1>
          <p className="text-red-200">Super Admin Portal Entry Point</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-error/20 border border-red-500/50 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-error" />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleGatekeeperAuth} className="space-y-6">
            <div>
              <label className="block text-red-200 text-sm font-medium mb-2">Gatekeeper Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-error" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gatekeeper@example.com"
                  className="pl-11 bg-white/10 border-white/20 text-white placeholder-red-300"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-red-200 text-sm font-medium mb-2">Gatekeeper Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-error" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter gatekeeper password"
                  className="pl-11 bg-white/10 border-white/20 text-white placeholder-red-300"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-medium py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  Access Super Admin Portal
                  <Shield className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button onClick={() => router.push('/login')} className="text-red-300 hover:text-white text-sm transition-colors">
              Back to regular login
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-red-300 text-xs flex items-center justify-center gap-2">
            <Shield className="w-3 h-3" />
            Two-tier security - Authorized personnel only
          </p>
        </div>
      </div>
    </div>
  );
}
