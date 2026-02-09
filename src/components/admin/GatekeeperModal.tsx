'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';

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
      const response = await fetch('/api/auth/super-admin/gatekeeper/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Set gatekeeper token cookie
        document.cookie = `super_admin_gatekeeper=dev-gatekeeper-secret-key-2024; path=/; max-age=${60 * 60}; SameSite=lax; secure`;
        router.push('/super-admin-login');
        onClose();
      } else {
        setError(data.error || 'Invalid gatekeeper credentials');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-8 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-bold text-white">Gatekeeper Access</h2>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mb-6 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">
              First layer of security. Enter gatekeeper credentials to continue.
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Gatekeeper Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                  placeholder="gatekeeper@bnb.app"
                className="w-full pl-11 pr-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Password
            </label>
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
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Continue</span>
            )}
          </button>
        </form>

        {/* Help Section */}
        <div className="mt-6 pt-4 border-t border-gray-700">
          <div className="text-center">
            <p className="text-purple-200 text-sm mb-2">Gatekeeper Credentials:</p>
            <div className="bg-black/20 rounded-lg p-3 text-xs">
              <p className="text-red-300">Email: gatekeeper@bnb.app</p>
              <p className="text-red-300">Password: Gatekeeper@12345</p>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-xs">
            Secure gatekeeper access • Authorized personnel only
          </p>
        </div>
      </div>
    </div>
  );
}
