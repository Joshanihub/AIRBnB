/**
 * Hidden Admin Login Component
 * Triggered by Ctrl+Alt+4 key combination
 * Enhanced with IP allowlist and 2FA enforcement
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, AlertCircle, AlertTriangle, Smartphone, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import GatekeeperModal from './GatekeeperModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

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

  // Check if admin login is enabled via backend config
  useEffect(() => {
    const checkAdminFeature = async () => {
      try {
        const response = await fetch('/api/v1/admin/feature-enabled', {
          method: 'GET',
          credentials: 'include'
        });
        const data = await response.json();
        setAdminLoginEnabled(data.enabled || false);
      } catch (error) {
        console.error('Failed to check admin feature:', error);
        setAdminLoginEnabled(false);
      }
    };

    if (isOpen) {
      checkAdminFeature();
    }
  }, [isOpen]);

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[9999] p-4">
      <div
        className="glass-panel rounded-3xl p-8 max-w-md w-full mx-4 border border-bnb-silver/10 relative overflow-hidden"
        onKeyDown={handleKeyDown}
      >
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-bnb-accent/5 rounded-full blur-2xl"></div>
        </div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-bnb-accent to-bnb-primary-600 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-bnb-cream" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-bnb-cream">Admin Access</h2>
              <p className="text-xs text-bnb-silver/60">Secure management portal</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-bnb-silver/50 hover:text-bnb-cream transition-colors text-xl font-light"
          >
            ×
          </button>
        </div>

        {/* IP Allowlist Check */}
        {isIpAllowed === false && (
          <div className="mb-4 p-4 bg-bnb-error-500/10 border border-bnb-error-500/30 rounded-xl relative z-10">
            <div className="flex items-center gap-3 text-bnb-error-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm font-medium">Access denied from this IP address</span>
            </div>
          </div>
        )}

        {/* Login Attempts Warning */}
        {loginAttempts >= 3 && loginAttempts < 5 && (
          <div className="mb-4 p-4 bg-bnb-warning-500/10 border border-bnb-warning-500/30 rounded-xl relative z-10">
            <div className="flex items-center gap-3 text-bnb-warning-400">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm font-medium">
                {5 - loginAttempts} attempts remaining before temporary block
              </span>
            </div>
          </div>
        )}

        {/* Blocked State */}
        {isBlocked && (
          <div className="mb-4 p-4 bg-bnb-error-500/10 border border-bnb-error-500/30 rounded-xl relative z-10">
            <div className="flex items-center gap-3 text-bnb-error-400">
              <Lock className="w-5 h-5" />
              <span className="text-sm font-medium">
                Too many failed attempts. Try again in {formatBlockTime(blockTimeLeft)}
              </span>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="mb-6 p-4 bg-bnb-warning-500/10 border border-bnb-warning-500/30 rounded-xl relative z-10">
          <div className="flex items-center gap-3 text-bnb-warning-400">
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm font-medium">
              Protected admin area. Unauthorized access will be logged and reported.
            </span>
          </div>
        </div>

        {/* Login Forms */}
        {isIpAllowed !== false && !isBlocked && (
          <>
            {step === 'credentials' ? (
              <form onSubmit={handleCredentialSubmit} className="space-y-5 relative z-10">
                <Input
                  label="Admin Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.com"
                  leftIcon={Mail}
                  textColor="text-bnb-dark"
                  required
                />

                <Input
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  leftIcon={Lock}
                  textColor="text-bnb-dark"
                  showPasswordToggle
                  required
                />

                {error && (
                  <div className="p-4 bg-bnb-error-500/10 border border-bnb-error-500/30 rounded-xl">
                    <p className="text-sm text-bnb-error-400 font-medium">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  isLoading={isLoading}
                  className="w-full"
                  variant="primary"
                >
                  Continue to Admin Portal
                </Button>
              </form>
            ) : (
              <form onSubmit={handleTotpSubmit} className="space-y-5 relative z-10">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-bnb-info-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Smartphone className="w-8 h-8 text-bnb-info-400" />
                  </div>
                  <p className="text-bnb-cream font-medium mb-1">Two-Factor Authentication</p>
                  <p className="text-sm text-bnb-silver/60">Enter your 2FA code to continue</p>
                </div>

                <div className="relative">
                  <Input
                    label="Authentication Code"
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    required
                    textColor="text-bnb-dark"
                    className="text-center text-2xl tracking-widest font-mono font-bold placeholder:text-bnb-silver/60"
                  />
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="flex gap-1">
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <div
                          key={index}
                          className="w-10 h-12 border-b border-bnb-silver/30"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-bnb-error-500/10 border border-bnb-error-500/30 rounded-xl">
                    <p className="text-sm text-bnb-error-400 font-medium">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading || totpCode.length !== 6}
                  isLoading={isLoading}
                  className="w-full"
                  variant="primary"
                >
                  Verify 2FA Code
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setError('');
                  }}
                  className="w-full"
                  variant="ghost"
                >
                  Back to Login
                </Button>
              </form>
            )}
          </>
        )}

        {/* Security Notice */}
        <div className="mt-6 pt-6 border-t border-bnb-silver/20 relative z-10">
          <p className="text-xs text-bnb-silver/50 text-center">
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
      if (e.ctrlKey && e.altKey && e.key === '4') {
        e.preventDefault();
        e.stopPropagation();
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
