'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Lock, ChevronRight, Building2, ShieldQuestion, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What is your mother's maiden name?",
  "What city were you born in?",
  "What was your favorite subject in high school?",
  "What is the name of your childhood best friend?"
];

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [step, setStep] = useState(1); // 1: Info, 2: Security
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    business_name: '',
    security_question: SECURITY_QUESTIONS[0],
    security_answer: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone.startsWith('254') ? formData.phone : `254${formData.phone}`,
        password: formData.password,
        role: isAdmin ? 'admin' : 'client',
        business_name: isAdmin ? formData.business_name : null,
        security_question: formData.security_question,
        security_answer: formData.security_answer
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        login(data.token, data.user);
        router.push(data.user.role === 'admin' ? '/admin' : '/');
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-10 bg-bnb-dark">
      <div className="w-full max-w-xl glass-panel rounded-[40px] p-10 md:p-14 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-bnb-accent/10 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter mb-3">Join AIRBnb</h1>
            <p className="text-bnb-silver/60 font-medium">Step {step}: {step === 1 ? 'Account Details' : 'Security Hardening'}</p>
          </div>

          {step === 1 && (
            <div className="flex p-1 bg-white/5 rounded-2xl mb-10 border border-white/5">
              <button onClick={() => setIsAdmin(false)} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${!isAdmin ? 'bg-bnb-accent text-bnb-cream shadow-lg' : 'text-bnb-silver/50'}`}>Guest Account</button>
              <button onClick={() => setIsAdmin(true)} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${isAdmin ? 'bg-blue-600 text-white shadow-lg' : 'text-bnb-silver/50'}`}>Manager</button>
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleRegister}>
            {step === 1 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="First Name" placeholder="John" icon={User} required value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                  <Input label="Last Name" placeholder="Doe" icon={User} required value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                </div>
                {isAdmin && <Input label="Business Name" placeholder="e.g. Serengeti Villas" icon={Building2} required value={formData.business_name} onChange={(e) => setFormData({...formData, business_name: e.target.value})} />}
                <Input label="Email Address" type="email" placeholder="john@example.com" icon={Mail} required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                <Input label="Phone Number" type="tel" placeholder="712345678" icon={Phone} required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                <Input label="Password" type="password" placeholder="••••••••" icon={Lock} required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </>
            ) : (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                <div className="p-6 rounded-3xl bg-bnb-accent/5 border border-bnb-accent/10 flex items-center gap-4">
                  <ShieldCheck className="w-8 h-8 text-bnb-accent" />
                  <p className="text-xs text-bnb-silver/60 leading-relaxed">Choose a security question to protect your account in case of recovery or unauthorized access.</p>
                </div>
                
                <div className="space-y-3">
                  <label className="block text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] ml-1">Select Question</label>
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-bnb-cream outline-none focus:ring-2 focus:ring-bnb-accent/40"
                    value={formData.security_question}
                    onChange={(e) => setFormData({...formData, security_question: e.target.value})}
                  >
                    {SECURITY_QUESTIONS.map(q => <option key={q} value={q} className="bg-bnb-dark">{q}</option>)}
                  </select>
                </div>

                <Input label="Your Secret Answer" placeholder="Enter answer..." icon={ShieldQuestion} required value={formData.security_answer} onChange={(e) => setFormData({...formData, security_answer: e.target.value})} />
              </div>
            )}
            
            <div className="pt-6">
              <Button type="submit" isLoading={loading} className={`w-full py-4 group ${isAdmin ? 'bg-blue-600' : 'btn-primary'}`}>
                {step === 1 ? 'Next: Add Security' : 'Finalize Account'} <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              {step === 2 && <button type="button" onClick={() => setStep(1)} className="w-full mt-4 text-xs font-bold text-bnb-silver/40 uppercase tracking-widest hover:text-bnb-cream">Go Back</button>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
