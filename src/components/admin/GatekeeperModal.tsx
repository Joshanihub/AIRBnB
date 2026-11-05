'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:4000';

interface GatekeeperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GatekeeperModal({ isOpen, onClose }: GatekeeperModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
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
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid gatekeeper credentials');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-8 max-w-md w-full mx-4">
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-error" />
            <h2 className="text-xl font-bold text-white">Gatekeeper Access</h2>
          </div>
        </div>

        <div className="mb-6 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="flex items-center gap-2 text-brand-accent">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">First layer of security. Sign in with a gatekeeper account.</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Gatekeeper Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="gatekeeper@example.com"
                className="w-full pl-11 pr-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter gatekeeper password"
                className="w-full pl-11 pr-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-700 rounded-lg">
              <p className="text-sm text-error">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : 'Continue'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-500 text-xs">Secure gatekeeper access - Authorized personnel only</p>
        </div>
      </div>
    </div>
  );
}

