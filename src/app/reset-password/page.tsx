'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!token) {
    return (
      <div className="text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-bnb-cream mb-4">Invalid Link</h1>
        <p className="text-bnb-silver/60 mb-8">This reset link is invalid or has expired.</p>
        <Link href="/forgot-password">
          <Button className="btn-primary w-full">Request New Link</Button>
        </Link>
      </div>
    );
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/login'), 3000);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to reset password');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!success ? (
        <>
          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Create New Password</h1>
            <p className="text-bnb-silver/60 font-medium text-sm leading-relaxed">
              Ensure your new password is at least 8 characters long.
            </p>
          </div>

          <form onSubmit={handleReset} className="space-y-6">
            <Input 
              label="New Password"
              type="password"
              placeholder="••••••••"
              leftIcon={Lock}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input 
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              leftIcon={Lock}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            
            {error && (
              <p className="text-red-400 text-xs font-bold text-center bg-red-400/5 py-2 rounded-lg border border-red-400/10">
                {error}
              </p>
            )}

            <Button 
              type="submit" 
              isLoading={loading}
              className="w-full py-4 btn-primary"
            >
              Reset Password
            </Button>
          </form>
        </>
      ) : (
        <div className="text-center py-10">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-green-400">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-bnb-cream tracking-tight mb-4">Password Updated</h2>
          <p className="text-bnb-silver/60 leading-relaxed mb-8">
            Your security has been hardened. Redirecting you to login...
          </p>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-bnb-accent animate-[shrink_3s_linear]" style={{ width: '100%' }}></div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-lg glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        <Suspense fallback={<div className="text-center text-bnb-silver">Loading session...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
