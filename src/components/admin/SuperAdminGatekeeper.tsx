'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, Key, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function SuperAdminGatekeeper() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGatekeeperAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Gatekeeper credentials (different from dashboard credentials)
    const GATEKEEPER_EMAIL = 'gatekeeper';
    const GATEKEEPER_PASSWORD = 'Gatekeeper@12345';

    // Debug logging
    console.log('Gatekeeper Debug:');
    console.log('Input email:', email);
    console.log('Input password:', password);
    console.log('Expected email:', GATEKEEPER_EMAIL);
    console.log('Expected password:', GATEKEEPER_PASSWORD);
    console.log('Email match:', email === GATEKEEPER_EMAIL);
    console.log('Password match:', password === GATEKEEPER_PASSWORD);

    if (email === GATEKEEPER_EMAIL && password === GATEKEEPER_PASSWORD) {
      // Set gatekeeper token cookie
      document.cookie = `super_admin_gatekeeper=dev-gatekeeper-secret-key-2024; path=/; max-age=${60 * 60}; SameSite=lax; secure`;
      
      // Redirect to super admin login page
      router.push('/super-admin-login');
    } else {
      setError('Invalid gatekeeper credentials');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
      
      <div className="relative w-full max-w-md">
        {/* Logo/Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <Key className="w-10 h-10 text-white" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Gatekeeper Access</h1>
          <p className="text-red-200">Super Admin Portal Entry Point</p>
        </div>

        {/* Gatekeeper Form */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleGatekeeperAuth} className="space-y-6">
            <div>
              <label className="block text-red-200 text-sm font-medium mb-2">
                Gatekeeper Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gatekeeper"
                  className="pl-11 bg-white/10 border-white/20 text-white placeholder-red-300"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-red-200 text-sm font-medium mb-2">
                Gatekeeper Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-400" />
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

          {/* Gatekeeper Credentials Info */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="text-center">
              <p className="text-red-200 text-sm mb-2">Gatekeeper Credentials:</p>
              <div className="bg-black/20 rounded-lg p-3 text-xs">
                <p className="text-red-300">Email: gatekeeper</p>
                <p className="text-red-300">Password: Gatekeeper@12345</p>
              </div>
            </div>
          </div>

          {/* Back to Regular Login */}
          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-red-300 hover:text-white text-sm transition-colors"
            >
              ← Back to regular login
            </button>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-red-300 text-xs flex items-center justify-center gap-2">
            <Shield className="w-3 h-3" />
            Two-tier security • Authorized personnel only
          </p>
        </div>
      </div>
    </div>
  );
}
