'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import GatekeeperModal from '@/components/admin/GatekeeperModal';

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showGatekeeperModal, setShowGatekeeperModal] = useState(false);

  useEffect(() => {
    // Check for gatekeeper token on page load
    const gatekeeperToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('super_admin_gatekeeper='))
      ?.split('=')[1];

    if (!gatekeeperToken || gatekeeperToken !== 'dev-gatekeeper-secret-key-2024') {
      setShowGatekeeperModal(true);
      return;
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Get gatekeeper token from cookie
    const gatekeeperToken = document.cookie
      .split('; ')
      .find(row => row.startsWith('super_admin_gatekeeper='))
      ?.split('=')[1];

    if (!gatekeeperToken) {
      setError('Gatekeeper access required. Please use Ctrl+Alt+4 to access gatekeeper first.');
      setLoading(false);
      return;
    }

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const response = await fetch('/api/v1/auth/super-admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Gatekeeper-Auth': gatekeeperToken,
        },
        body: JSON.stringify({
          email,
          password,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (response.ok) {
        // Debug: Log the full response
        console.log('API Response:', data);
        console.log('User role:', data.data?.user?.role);
        console.log('User role type:', typeof data.data?.user?.role);

        // Normalize role to lowercase for frontend consistency
        const userRole = data.data?.user?.role?.toLowerCase();
        console.log('Normalized role:', userRole);

        // Verify it's a Super Admin
        if (userRole !== 'super_admin') {
          setError(`Access denied. This login is for Super Admins only. Your role: ${userRole}`);
          setLoading(false);
          return;
        }

        // Store tokens in localStorage for frontend
        localStorage.setItem('admin_token', data.data?.token);
        localStorage.setItem('admin_user', JSON.stringify(data.data?.user));
        localStorage.setItem('bnb_token', data.data?.token);
        localStorage.setItem('bnb_refresh_token', data.data?.refreshToken || '');
        localStorage.setItem('bnb_user', JSON.stringify(data.data?.user));

        // Set cookies for middleware compatibility
        document.cookie = `admin_token=${data.data?.token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
        document.cookie = `admin_user=${encodeURIComponent(JSON.stringify(data.data?.user))}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
        document.cookie = `bnb_token=${data.data?.token}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;
        document.cookie = `bnb_user=${encodeURIComponent(JSON.stringify(data.data?.user))}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=lax`;

        console.log('✅ Super Admin login successful:', data.data?.user);
        console.log('🎯 Redirecting to Super Admin dashboard...');

        // Force redirect to Super Admin dashboard
        window.location.href = '/super-admin';
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error instanceof Error && error.name === 'AbortError') {
        setError('Request timed out. Please check if the server is running and try again.');
      } else {
        setError('Network error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GatekeeperModal
        isOpen={showGatekeeperModal}
        onClose={() => setShowGatekeeperModal(false)}
      />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
      
      <div className="relative w-full max-w-md">
        {/* Logo/Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <Shield className="w-10 h-10 text-white" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Super Admin</h1>
          <p className="text-purple-200">Platform Administration Portal</p>
        </div>

        {/* Login Form */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-purple-200 text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bnb.app"
                  className="pl-11 bg-white/10 border-white/20 text-white placeholder-purple-300"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-purple-200 text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-11 bg-white/10 border-white/20 text-white placeholder-purple-300"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  Access Super Admin
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          {/* Help Section */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="text-center">
              <p className="text-purple-200 text-sm mb-2">Super Admin Credentials:</p>
              <div className="bg-black/20 rounded-lg p-3 text-xs">
                <p className="text-purple-300">Email: admin@bnb.app</p>
                <p className="text-purple-300">Password: Admin@12345</p>
              </div>
            </div>
          </div>

          {/* Back to Regular Login */}
          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-purple-300 hover:text-white text-sm transition-colors"
            >
              ← Back to regular login
            </button>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-purple-300 text-xs flex items-center justify-center gap-2">
            <Shield className="w-3 h-3" />
            Secure admin access • Authorized personnel only
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
