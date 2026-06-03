'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User as UserIcon, Mail, Phone, Lock, ChevronRight, Building2, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import { Card } from '@/components/ui';
import { Badge } from '@/components/ui';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/utils/supabase/client';

declare global {
  interface Window {
    google: any;
  }
}

const formatGoogleAuthError = (error: unknown) => {
  const message = error instanceof Error ? error.message : '';

  if (
    message.includes('accounts.google.com') ||
    message.toLowerCase().includes('provider') ||
    message.toLowerCase().includes('issuer')
  ) {
    return 'Google sign-in is not enabled in Supabase Auth. Enable Authentication > Providers > Google in Supabase and add the Google OAuth Client ID and Client Secret.';
  }

  return message || 'Google authentication failed.';
};

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const { t } = useTranslation();

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    business_name: ''
  });

  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const completeSupabaseRegistration = useCallback(async () => {
    const user = await refreshUser();
    if (!user) {
      router.push('/login?registered=check-email');
      return;
    }

    if (user.role === 'super_admin') {
      router.push('/super-admin');
    } else if (user.role === 'host') {
      router.push('/admin');
    } else {
      router.push('/');
    }
  }, [refreshUser, router]);

  // Google Sign In Initialization
  useEffect(() => {
    if (typeof window !== 'undefined' && window.google && googleClientId) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: any) => {
          setLoading(true);
          try {
            if (!isSupabaseConfigured()) {
              throw new Error('Supabase Auth is not configured.');
            }

            const supabase = createSupabaseBrowserClient();
            const { error } = await supabase.auth.signInWithIdToken({
              provider: 'google',
              token: response.credential,
            });

            if (error) throw error;
            await completeSupabaseRegistration();
          } catch (error) {
            alert(formatGoogleAuthError(error));
          } finally {
            setLoading(false);
          }
        },
      });

      if (googleButtonRef.current) {
        // Clear any existing content
        googleButtonRef.current.innerHTML = '';
        
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          theme: "outline",
          size: "large",
          width: googleButtonRef.current.offsetWidth,
          text: "continue_with",
          shape: "pill"
        });
      }
    }
  }, [googleClientId, completeSupabaseRegistration]);

  const handleRegister = async () => {
    if (!formData.email || !formData.phone || !formData.password) {
      alert("Please fill in all required fields.");
      return;
    }
    if (!formData.firstName.trim()) {
      alert("Please enter your first name.");
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseConfigured()) {
        throw new Error('Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
      }

      const phone = formData.phone.startsWith('254') ? formData.phone : `254${formData.phone.startsWith('0') ? formData.phone.substring(1) : formData.phone}`;
      const name = `${formData.firstName} ${formData.lastName}`.trim();
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name,
            phone,
            requested_role: isAdmin ? 'HOST' : 'CLIENT',
            business_name: isAdmin ? formData.business_name : null,
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        await completeSupabaseRegistration();
      } else {
        alert('Account created. Check your email to confirm your account, then sign in.');
        router.push('/login?registered=check-email');
      }
    } catch (err: any) {
      alert(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-28 pb-10 bg-bnb-dark">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card variant="glass" className="p-10 md:p-14 border border-bnb-silver/10 relative overflow-hidden">
          
          {/* Content */}
          <div className="relative z-10">

          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Join AIRBnb</h1>
            <p className="text-bnb-silver/60 text-sm">Start your journey into premium comfort.</p>
          </div>

          {/* Master Registration Credentials Alert */}
          <div className="mb-8 p-4 bg-bnb-accent/10 border border-bnb-accent/20 rounded-2xl">
            <Badge variant="primary" className="w-full justify-center">
              <ShieldCheck className="w-4 h-4 mr-2" />
              Master Registration Access Enabled
            </Badge>
          </div>

          <div className="flex p-1 bg-bnb-glass rounded-2xl mb-10 border border-bnb-silver/10">
            <button
              onClick={() => setIsAdmin(false)}
              className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", !isAdmin ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/60 hover:text-bnb-cream")}
            >
              Guest
            </button>
            <button
              onClick={() => setIsAdmin(true)}
              className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", isAdmin ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/60 hover:text-bnb-cream")}
            >
              Manager
            </button>
          </div>

          {/* Google Sign In Button */}
          <div className="mb-6 relative">
            {/* Google's rendered button container - hidden until Google script loads */}
            <div 
              ref={googleButtonRef} 
              className="w-full flex justify-center absolute inset-0 z-10" 
              style={{ opacity: 0 }}
            />
            
            {/* Always-visible Google button */}
            <button
              type="button"
              onClick={() => {
                if (!googleClientId || googleClientId === 'your-google-client-id') {
                  alert('Google Sign-In requires configuration. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.');
                } else if (typeof window !== 'undefined' && !window.google) {
                  alert('Google Sign-In is loading. Please wait a moment and try again.');
                }
              }}
              className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold py-3.5 px-4 rounded-full border border-gray-200 hover:bg-gray-50 transition-all duration-200 shadow-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="var(--color-info)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="var(--color-success)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="var(--color-warning)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="var(--color-error)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
            
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full z-50">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary border-t-transparent"></div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-bnb-silver/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-bnb-dark px-3 text-bnb-silver/60">or register with email</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Input
              label="First Name"
              placeholder="John"
              leftIcon={UserIcon}
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              className="relative z-20"
              type="text"
            />
            <Input
              label="Last Name"
              placeholder="Doe"
              leftIcon={UserIcon}
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              className="relative z-20"
              type="text"
            />
          </div>

          {isAdmin && (
            <div className="mb-6">
              <Input
                label="Business Name"
                placeholder="e.g. Serengeti Villas"
                leftIcon={Building2}
                value={formData.business_name}
                onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                className="relative z-20"
                type="text"
              />
            </div>
          )}

          <div className="space-y-6">
            <Input
              label="Email Address"
              placeholder="john@example.com"
              leftIcon={Mail}
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="relative z-20"
            />
            
            <div className="space-y-2">
              <label className="block text-xs font-bold text-bnb-silver/60 uppercase tracking-[0.2em] ml-1">Phone number</label>
              <div className="flex gap-3">
                <div className="bg-bnb-glass px-4 h-14 flex items-center justify-center rounded-2xl border border-bnb-silver/20 font-bold text-bnb-cream">+254</div>
                <div className="flex-1">
                  <Input
                    placeholder="712345678"
                    leftIcon={Phone}
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    variant="filled"
                    className="relative z-20"
                  />
                </div>
              </div>
            </div>

            <Input
              label="Password"
              placeholder="••••••••"
              leftIcon={Lock}
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="relative z-20"
            />

            <Button
              onClick={handleRegister}
              isLoading={loading}
              variant="primary"
              className="w-full py-4 h-16 rounded-2xl flex items-center justify-center gap-3 relative z-20"
            >
              <span className="font-bold">Create Account</span>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          <div className="mt-10 pt-8 border-t border-bnb-silver/20 text-center">
            <p className="text-sm text-bnb-silver/60">
              Already a member? <Link href="/login" className="text-bnb-accent font-bold hover:text-bnb-primary-600 transition-colors">Sign in</Link>
            </p>
          </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
