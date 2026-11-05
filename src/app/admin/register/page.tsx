'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Phone, Lock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { Card } from '@/components/ui';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:4000';

export default function AdminRegisterPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    business_name: '',
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.firstName.trim()) {
      setError('First name is required');
      return;
    }
    if (!formData.email) {
      setError('Email is required');
      return;
    }
    if (!formData.phone) {
      setError('Phone number is required');
      return;
    }
    if (!formData.password) {
      setError('Password is required');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!formData.business_name.trim()) {
      setError('Business name is required for property managers');
      return;
    }

    setLoading(true);

    try {
      const phone = formData.phone.startsWith('254')
        ? formData.phone
        : `254${formData.phone.startsWith('0') ? formData.phone.substring(1) : formData.phone}`;
      const name = `${formData.firstName} ${formData.lastName}`.trim();

      // Register via backend API
      const response = await fetch(`${BACKEND_API_URL}/api/v1/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: formData.email,
          password: formData.password,
          phone,
          role: 'HOST', // Property managers are HOSTs
          business_name: formData.business_name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Registration failed');
      }

      // Redirect to admin login with success message
      router.push('/admin/login?registered=success');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card variant="glass" className="p-8 space-y-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Become a Property Manager
            </h1>
            <p className="text-sm text-muted-foreground">
              Start earning with your properties
            </p>
          </div>

          {error && (
            <Card className="p-4 border-l-4 border-l-red-500 bg-red-50/50">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-error">
                  <AlertCircle className="w-3 h-3 text-white" />
                </div>
                <p className="text-sm text-slate-800">{error}</p>
              </div>
            </Card>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="First Name"
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={loading}
                required
              />
              <Input
                label="Last Name"
                type="text"
                placeholder="Doe"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={loading}
              />
            </div>

            <Input
              label="Business Name"
              type="text"
              placeholder="e.g. Serengeti Villas"
              value={formData.business_name}
              onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
              disabled={loading}
              required
            />

            <Input
              label="Email"
              type="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              leftIcon={Mail}
              variant="filled"
              autoComplete="email"
              disabled={loading}
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+254 7XX XXXXX"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              leftIcon={Phone}
              variant="filled"
              disabled={loading}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              leftIcon={Lock}
              variant="filled"
              autoComplete="new-password"
              disabled={loading}
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              leftIcon={Lock}
              variant="filled"
              autoComplete="new-password"
              disabled={loading}
              required
            />

            <Button type="submit" isLoading={loading} className="w-full" size="lg">
              Create Account
            </Button>
          </form>

          <div className="pt-6 border-t border-border space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/admin/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
            <p className="text-center text-xs text-muted-foreground">
              Looking for guest account?{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                Register as guest
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
