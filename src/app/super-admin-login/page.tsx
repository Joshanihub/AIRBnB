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
      <div className="min-h-screen bg-gradient-to-br from-bnb-dark via-bnb-dark/95 to-bnb-dark flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-bnb-accent/3 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-bnb-accent/3 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-bnb-primary-600/2 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>
      
      <div className="relative w-full max-w-md">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
        </div>
        
        {/* Logo/Icon */}
        <div className="flex justify-center mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent"></div>
            <Shield className="w-12 h-12 text-bnb-cream relative z-10" />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-bnb-cream mb-3 tracking-tight">Super Admin</h1>
          <p className="text-bnb-silver/70 text-lg">Platform Administration Portal</p>
        </div>

        {/* Login Form */}
        <div className="glass-panel rounded-3xl p-10 border border-bnb-silver/10 relative overflow-hidden">
          {/* Background decorative elements for card */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-bnb-accent/5 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-bnb-accent/5 rounded-full blur-2xl"></div>
          </div>
          {/* Content */}
          <div className="relative z-10">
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
                  placeholder="admin@bnb.app"
                  className="pl-12 bg-bnb-glass/20 border-bnb-silver/20 text-bnb-cream placeholder:text-bnb-silver/40 relative z-20"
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
                  className="pl-12 bg-bnb-glass/20 border-bnb-silver/20 text-bnb-cream placeholder:text-bnb-silver/40 relative z-20"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              isLoading={loading}
              className="w-full bg-gradient-to-r from-bnb-accent to-bnb-primary-600 hover:from-bnb-primary-600 hover:to-bnb-primary-700 text-bnb-cream font-semibold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 relative z-20 text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Access Super Admin Portal
            </Button>
          </form>

          {/* Help Section */}
          <div className="mt-8 pt-8 border-t border-bnb-silver/20">
            <div className="text-center">
              <p className="text-bnb-silver/70 text-sm font-medium mb-3">Super Admin Credentials:</p>
              <div className="bg-bnb-glass/20 rounded-xl p-4 text-xs space-y-1">
                <p className="text-bnb-silver/60">Email: admin@bnb.app</p>
                <p className="text-bnb-silver/60">Password: Admin@12345</p>
              </div>
            </div>
          </div>

          {/* Back to Regular Login */}
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-bnb-silver/60 hover:text-bnb-cream text-sm transition-colors font-medium"
            >
              ← Back to regular login
            </button>
          </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-8 text-center">
          <p className="text-bnb-silver/60 text-xs flex items-center justify-center gap-2 font-medium">
            <Shield className="w-4 h-4" />
            Secure admin access • Authorized personnel only
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
