'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, Mail, AlertCircle } from 'lucide-react';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';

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
      if (!isSupabaseConfigured()) throw new Error('Supabase Auth is not configured.');

      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError || !data.session) throw signInError || new Error('Gatekeeper sign-in failed');

      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('role')
        .eq('supabase_auth_id', data.user.id)
        .single();

      if (profileError) throw profileError;
      if (String(profile?.role || '').toUpperCase() !== 'GATEKEEPER') {
        throw new Error('This account is not authorized for gatekeeper access.');
      }

      document.cookie = `super_admin_gatekeeper=${data.session.access_token}; path=/; max-age=${60 * 60}; SameSite=lax; secure`;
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
            <Shield className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-bold text-white">Gatekeeper Access</h2>
          </div>
        </div>

        <div className="mb-6 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">First layer of security. Sign in with a gatekeeper Supabase account.</span>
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
                placeholder="gatekeeper.test@bnb.app"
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
              <p className="text-sm text-red-400">{error}</p>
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

