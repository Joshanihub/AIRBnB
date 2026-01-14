'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Lock, ChevronRight, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    business_name: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone.startsWith('254') ? formData.phone : `254${formData.phone}`,
        password: formData.password,
        role: isAdmin ? 'admin' : 'client',
        business_name: isAdmin ? formData.business_name : null
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        login(data.token, data.user);
        if (data.user.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      alert('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-xl glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-bnb-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-bnb-accent/5 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Join AIRBnb</h1>
            <p className="text-bnb-silver/60 font-medium">Start your journey into premium comfort.</p>
          </div>

          <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
            <button 
              onClick={() => setIsAdmin(false)}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                !isAdmin ? 'bg-bnb-accent text-bnb-cream shadow-lg' : 'text-bnb-silver/50 hover:text-bnb-silver'
              }`}
            >
              Guest Account
            </button>
            <button 
              onClick={() => setIsAdmin(true)}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all duration-300 ${
                isAdmin ? 'bg-blue-600 text-white shadow-lg' : 'text-bnb-silver/50 hover:text-bnb-silver'
              }`}
            >
              Property Manager
            </button>
          </div>
          
          <form className="space-y-6" onSubmit={handleRegister}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="First Name" 
                placeholder="John"
                icon={User}
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
              <Input 
                label="Last Name" 
                placeholder="Doe"
                icon={User}
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
            
            {isAdmin && (
              <Input 
                label="Business Name" 
                placeholder="e.g. Serengeti Villas"
                icon={Building2}
                required
                value={formData.business_name}
                onChange={(e) => setFormData({...formData, business_name: e.target.value})}
              />
            )}

            <Input 
              label="Email Address" 
              type="email"
              placeholder="john@example.com"
              icon={Mail}
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
            <Input 
              label="Phone Number" 
              type="tel"
              placeholder="712345678"
              icon={Phone}
              required
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
            <Input 
              label="Password" 
              type="password"
              placeholder="••••••••"
              icon={Lock}
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            
            <div className="pt-6">
              <Button 
                type="submit"
                isLoading={loading}
                className={`w-full py-4 group ${isAdmin ? 'bg-blue-600 hover:bg-blue-700 text-white border-none' : 'btn-primary'}`}
              >
                Create {isAdmin ? 'Manager' : 'Guest'} Account <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </form>

          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-bnb-silver/60 font-medium">
              Already a member? <Link href="/login" className="text-bnb-accent font-bold hover:text-bnb-accent/80 transition-colors">Sign in to your account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
