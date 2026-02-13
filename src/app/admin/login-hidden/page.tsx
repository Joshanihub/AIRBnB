'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';

export default function HiddenAdminLoginPage() {
  const router = useRouter();
  const { login, user: currentAuthUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI !== 'true') {
      router.push('/login');
      return;
    }

    if (currentAuthUser) {
      if (currentAuthUser.role === 'super_admin') {
        router.push('/super-admin');
      } else if (currentAuthUser.role === 'host') {
        router.push('/admin');
      } else {
        router.push('/rooms');
      }
    }
  }, [currentAuthUser, router]);

  const handleLogin = async () => {
    if (!email || !password) return;

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/v1/admin/auth/login', {
        email,
        password
      });

      if (res.data.requires2FA) {
        // Handle 2FA
        alert('2FA required. Please implement 2FA flow.');
        return;
      }

      const user = res.data.data.user;
      const token = res.data.data.token;

      // Normalize role
      const normalizedUser = {
        ...user,
        role: user.role.toLowerCase()
      };

      login(token, '', normalizedUser);

      if (normalizedUser.role === 'super_admin') {
        router.push('/super-admin');
      } else {
        router.push('/admin');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  if (process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI !== 'true') {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-md glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-red-400 text-[10px] font-bold uppercase tracking-widest mb-4">
              <ShieldCheck className="w-3 h-3" /> Hidden Admin Access
            </div>
            <h1 className="text-3xl font-bold text-bnb-cream tracking-tighter mb-3">
              Admin Login
            </h1>
            <p className="text-sm text-bnb-silver/60">
              Restricted access for system administrators
            </p>
          </div>

          <div className="space-y-6">
            <Input
              label="Admin Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={Mail}
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={Lock}
            />
            <Button
              onClick={handleLogin}
              isLoading={loading}
              className="btn-primary w-full py-4 h-14"
            >
              Access Admin Panel
            </Button>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <button
              onClick={() => router.push('/login')}
              className="text-sm text-bnb-silver/60 hover:text-bnb-accent"
            >
              Back to main login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
