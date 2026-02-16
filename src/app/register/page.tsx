'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User as UserIcon, Mail, Phone, Lock, ChevronRight, Building2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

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

  const handleRegister = async () => {
    if (!formData.email || !formData.phone || !formData.password) {
      alert("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone.startsWith('254') ? formData.phone : `254${formData.phone.startsWith('0') ? formData.phone.substring(1) : formData.phone}`,
        password: formData.password,
        role: isAdmin ? 'SUPER_ADMIN' : 'CLIENT',
        business_name: isAdmin ? formData.business_name : null,
      };

      const res = await axios.post('http://localhost:5000/api/v1/auth/signup', payload);

      if (res.status === 201) {
        const { accessToken, refreshToken, user } = res.data;
        login(accessToken, refreshToken, user);

        if (user.role === 'SUPER_ADMIN') {
          router.push('/super-admin');
        } else if (user.role === 'HOST') {
          router.push('/admin');
        } else {
          router.push('/rooms');
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-28 pb-10 bg-bnb-dark">
      <div className="w-full max-w-2xl glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Join AIRBnb</h1>
            <p className="text-bnb-silver/60 text-sm">Start your journey into premium comfort.</p>
          </div>

          {/* Master Registration Credentials Alert */}
          <div className="mb-8 p-4 bg-bnb-accent/10 border border-bnb-accent/20 rounded-2xl">
            <p className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest text-center">Master Registration Access Enabled</p>
          </div>

          <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
            <button
              onClick={() => setIsAdmin(false)}
              className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", !isAdmin ? "bg-bnb-accent text-bnb-cream shadow-lg" : "text-bnb-silver/50")}
            >
              Guest
            </button>
            <button
              onClick={() => setIsAdmin(true)}
              className={clsx("flex-1 py-3 text-sm font-bold rounded-xl transition-all", isAdmin ? "bg-blue-500 text-bnb-cream shadow-lg" : "text-bnb-silver/50")}
            >
              Manager
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Input
              label="First Name"
              placeholder="John"
              icon={UserIcon}
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
            />
            <Input
              label="Last Name"
              placeholder="Doe"
              icon={UserIcon}
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
            />
          </div>

          {isAdmin && (
            <div className="mb-6">
              <Input
                label="Business Name"
                placeholder="e.g. Serengeti Villas"
                icon={Building2}
                value={formData.business_name}
                onChange={(e) => setFormData({...formData, business_name: e.target.value})}
              />
            </div>
          )}

          <div className="space-y-6">
            <Input
              label="Email Address"
              placeholder="john@example.com"
              icon={Mail}
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
            
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Phone number</label>
              <div className="flex gap-3">
                <div className="bg-white/5 px-4 h-14 flex items-center justify-center rounded-2xl border border-white/10 font-bold text-bnb-cream">+254</div>
                <div className="flex-1">
                  <Input
                    placeholder="712345678"
                    icon={Phone}
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <Input
              label="Password"
              placeholder="••••••••"
              icon={Lock}
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />

            <Button
              onClick={handleRegister}
              isLoading={loading}
              className={clsx("w-full py-4 h-16 rounded-2xl flex items-center justify-center gap-3", isAdmin ? "bg-blue-600 hover:bg-blue-700" : "btn-primary")}
            >
              <span className="font-bold">Create Account</span>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-bnb-silver/60">
              Already a member? <Link href="/login" className="text-bnb-accent font-bold">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
