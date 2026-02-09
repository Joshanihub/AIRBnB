/**
 * Hidden Admin Login Component
 * Triggered by Ctrl+Alt+9 key combination
 * Enhanced with IP allowlist and 2FA enforcement
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, AlertCircle, AlertTriangle, Smartphone, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import GatekeeperModal from './GatekeeperModal';

interface HiddenAdminLoginProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HiddenAdminLogin({ isOpen, onClose }: HiddenAdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'credentials' | 'totp'>('credentials');
  const [tempToken, setTempToken] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeLeft, setBlockTimeLeft] = useState(0);
  const [isIpAllowed, setIsIpAllowed] = useState<boolean | null>(null);
  const [adminLoginEnabled, setAdminLoginEnabled] = useState(false);
  const router = useRouter();

  // Check if admin login is enabled
  useEffect(() => {
    setAdminLoginEnabled(
      process.env.NODE_ENV !== 'production' || 
      process.env.NEXT_PUBLIC_ADMIN_LOGIN_ENABLED === 'true'
    );
  }, []);

  // Check IP allowlist when modal opens
  const checkIpAllowlist = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/admin/check-ip', {
        method: 'GET',
        credentials: 'include'
      });
      const data = await response.json();
      setIsIpAllowed(data.allowed);
      
      if (!data.allowed) {
        setError(`Access denied from this IP address. Allowed IPs: ${data.allowedIPs?.join(', ') || 'None configured'}`);
      }
    } catch (error) {
      console.error('IP check failed:', error);
      setIsIpAllowed(false);
      setError('Unable to verify IP allowlist status');
    }
  }, []);

  // Check IP when modal opens
  useEffect(() => {
    if (isOpen && adminLoginEnabled) {
      checkIpAllowlist();
    }
  }, [isOpen, adminLoginEnabled, checkIpAllowlist]);

  // Handle credential submission
  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loginAttempts >= 5) {
      setIsBlocked(true);
      setBlockTimeLeft(300); // 5 minutes block
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          isAdmin: true
        }),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.requires2FA) {
          setTempToken(data.tempToken);
          setStep('totp');
        } else {
          setLoginAttempts(prev => prev + 1);
          setError(data.error || data.message || 'Login failed');
        }
        return;
      }

      // Store admin session securely
      if (data.data?.token) {
        localStorage.setItem('admin_token', data.data.token);
        localStorage.setItem('admin_user', JSON.stringify(data.data.user));
        
        toast.success('Admin access granted');
        router.push('/super-admin');
        onClose();
      }
    } catch (err) {
      setLoginAttempts(prev => prev + 1);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle 2FA submission
  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/admin/verify-2fa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          tempToken, 
          totpCode: totpCode.replace(/\s/g, '') 
        }),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('admin_token', data.token);
        localStorage.setItem('admin_user', JSON.stringify(data.user));
        
        toast.success('Admin access granted');
        router.push('/admin/dashboard');
        onClose();
      } else {
        setError(data.error || '2FA verification failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Block timer
  useEffect(() => {
    if (isBlocked && blockTimeLeft > 0) {
      const timer = setTimeout(() => {
        setBlockTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (blockTimeLeft === 0) {
      setIsBlocked(false);
      setLoginAttempts(0);
    }
  }, [isBlocked, blockTimeLeft]);

  // Format block time
  const formatBlockTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen || !adminLoginEnabled) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div 
        className="bg-gray-900 border border-gray-700 rounded-lg p-8 max-w-md w-full mx-4"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-bold text-white">Admin Access</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            ×
          </button>
        </div>

        {/* IP Allowlist Check */}
        {isIpAllowed === false && (
          <div className="mb-4 p-3 bg-red-900/20 border border-red-700 rounded-lg">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">Access denied from this IP address</span>
            </div>
          </div>
        )}

        {/* Login Attempts Warning */}
        {loginAttempts >= 3 && loginAttempts < 5 && (
          <div className="mb-4 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">
                {5 - loginAttempts} attempts remaining before temporary block
              </span>
            </div>
          </div>
        )}

        {/* Blocked State */}
        {isBlocked && (
          <div className="mb-4 p-3 bg-red-900/20 border border-red-700 rounded-lg">
            <div className="flex items-center gap-2 text-red-400">
              <Lock className="w-4 h-4" />
              <span className="text-sm">
                Too many failed attempts. Try again in {formatBlockTime(blockTimeLeft)}
              </span>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="mb-6 p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">
              Protected admin area. Unauthorized access will be logged and reported.
            </span>
          </div>
        </div>

        {/* Login Forms */}
        {isIpAllowed !== false && !isBlocked && (
          <>
            {step === 'credentials' ? (
              <form onSubmit={handleCredentialSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                    Admin Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="admin@yourdomain.com"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 pr-10 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-900/20 border border-red-700 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <span>Continue</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleTotpSubmit} className="space-y-4">
                <div className="text-center mb-4">
                  <Smartphone className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-gray-300 text-sm">Enter your 2FA code</p>
                </div>

                <div>
                  <label htmlFor="totp" className="block text-sm font-medium text-gray-300 mb-1">
                    Authentication Code
                  </label>
                  <input
                    id="totp"
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-900/20 border border-red-700 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || totpCode.length !== 6}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setError('');
                  }}
                  className="w-full text-gray-400 hover:text-white text-sm py-2 transition-colors"
                >
                  Back to login
                </button>
              </form>
            )}
          </>
        )}

        {/* Security Notice */}
        <div className="mt-6 pt-4 border-t border-gray-700">
          <p className="text-xs text-gray-500 text-center">
            This is a secure admin portal. All access attempts are monitored and logged.
          </p>
        </div>
      </div>
    </div>
  );
}

// Hook to handle the keyboard shortcut for gatekeeper
export function useGatekeeperShortcut() {
  const [showGatekeeper, setShowGatekeeper] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log('🔑 Key pressed:', e.key, 'Ctrl:', e.ctrlKey, 'Alt:', e.altKey);
      // Check for Ctrl+Alt+4
      if (e.ctrlKey && e.altKey && e.key === '4') {
        e.preventDefault();
        e.stopPropagation();
        console.log('🎯 Ctrl+Alt+4 detected! Showing gatekeeper modal...');
        setShowGatekeeper(true);
      }
    };

    // Add event listener with capture to ensure it catches the event
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  return {
    showGatekeeper,
    setShowGatekeeper,
    GatekeeperComponent: () => (
      <GatekeeperModal
        isOpen={showGatekeeper}
        onClose={() => setShowGatekeeper(false)}
      />
    )
  };
}
