'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Calendar, 
  CreditCard, 
  MapPin, 
  ChevronRight,
  Camera,
  Save,
  Trash2,
  X,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, token, login, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [deactivateStep, setDeactivateStep] = useState(1); // 1: Info, 2: Verification
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    business_name: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        business_name: user.business_name || ''
      });
    }
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/v1/auth/profile`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        login(token!, updatedUser.user); 
        setShowSuccessToast(true);
        setIsEditing(false);
        setTimeout(() => setShowSuccessToast(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateRequest = async () => {
    setLoading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/v1/auth/delete-account`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setDeactivateStep(2);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 lg:px-16 bg-bnb-dark relative">
      
      {showSuccessToast && (
        <div className="fixed top-32 right-10 z-[200] animate-in slide-in-from-right-10 duration-500">
          <div className="bg-green-500/10 border border-green-500/20 backdrop-blur-xl px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-bnb-cream font-bold text-sm">Update Successful</p>
              <p className="text-bnb-silver/60 text-xs uppercase tracking-widest mt-0.5">Your profile is now in sync</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-10">
        
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-8 rounded-[40px] border-white/5 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-bnb-accent/5" />
            <div className="relative mt-4">
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
              <div onClick={handleImageClick} className="w-32 h-32 rounded-[40px] bg-white/5 border-4 border-bnb-dark mx-auto overflow-hidden group relative cursor-pointer">
                <div className="w-full h-full flex items-center justify-center text-bnb-silver/20 group-hover:bg-black/40 transition-all">
                  <User className="w-12 h-12" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-6 h-6 text-bnb-cream" />
                  </div>
                </div>
              </div>
              {user?.role === 'admin' && (
                <div className="absolute -bottom-2 right-1/4 bg-bnb-accent p-2 rounded-xl border-4 border-bnb-dark shadow-xl">
                  <ShieldCheck className="w-4 h-4 text-bnb-cream" />
                </div>
              )}
            </div>
            <div className="mt-6">
              <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">{user?.name || 'Guest User'}</h2>
              <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-[0.2em] mt-1">{user?.role === 'admin' ? 'Super Admin' : 'Registered Client'}</p>
            </div>
            <div className="mt-10 pt-8 border-t border-white/5 space-y-4">
              <Link href="/my-bookings" className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-bnb-silver/40" />
                  <span className="text-sm font-bold text-bnb-silver group-hover:text-bnb-cream">History</span>
                </div>
                <ChevronRight className="w-4 h-4 text-bnb-silver/20" />
              </Link>
              <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-4 h-4 text-bnb-silver/40" />
                  <span className="text-sm font-bold text-bnb-silver group-hover:text-bnb-cream">Payments</span>
                </div>
                <ChevronRight className="w-4 h-4 text-bnb-silver/20" />
              </button>
            </div>
          </div>
          <button onClick={() => setShowDeactivateModal(true)} className="w-full py-4 flex items-center justify-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest hover:bg-red-500/5 rounded-2xl transition-all">
            <Trash2 className="w-4 h-4" /> Deactivate Account
          </button>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-10 rounded-[40px] border-white/5">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-xl font-bold text-bnb-cream tracking-tight">Account Information</h3>
                <p className="text-xs text-bnb-silver/40 font-bold uppercase tracking-widest mt-1">Manage your identity and credentials</p>
              </div>
              <Button variant="ghost" onClick={() => setIsEditing(!isEditing)} className="text-bnb-accent text-xs font-bold uppercase tracking-widest">
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Full Name" value={formData.name} disabled={!isEditing} onChange={e => setFormData({...formData, name: e.target.value})} />
                <Input label="Email Address" value={formData.email} disabled={!isEditing} onChange={e => setFormData({...formData, email: e.target.value})} />
                <Input label="Phone Number" value={formData.phone} disabled={!isEditing} onChange={e => setFormData({...formData, phone: e.target.value})} />
                {user?.role === 'admin' && <Input label="Business Console Name" value={formData.business_name} disabled={!isEditing} onChange={e => setFormData({...formData, business_name: e.target.value})} />}
              </div>
              {isEditing && (
                <div className="pt-6 animate-in fade-in slide-in-from-bottom-2">
                  <Button type="submit" isLoading={loading} className="btn-primary px-12 h-14 gap-2">
                    <Save className="w-4 h-4" /> Save Profile
                  </Button>
                </div>
              )}
            </form>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <ShieldCheck className="w-8 h-8 text-green-400 mb-4" />
              <p className="text-sm font-bold text-bnb-cream">Verified Security</p>
              <p className="text-xs text-bnb-silver/40 mt-1 leading-relaxed">Your account is fully hardened with 256-bit encryption and active session monitoring.</p>
            </div>
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <MapPin className="w-8 h-8 text-bnb-accent mb-4" />
              <p className="text-sm font-bold text-bnb-cream">Primary Location</p>
              <p className="text-xs text-bnb-silver/40 mt-1 leading-relaxed">Location access is enabled for smart property discovery and real-time navigation.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Deactivate Modal */}
      {showDeactivateModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-lg rounded-[40px] border-red-500/20 p-10 text-center relative overflow-hidden">
            {deactivateStep === 1 ? (
              <>
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-red-400">
                  <AlertTriangle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-bnb-cream mb-4">Deactivate Account?</h2>
                <p className="text-bnb-silver/60 leading-relaxed mb-10 text-sm">
                  This will hide your profile and cancel all pending reservations. You can reactive your account within **30 days**. After that, your data will be permanently wiped.
                </p>
                <div className="flex flex-col gap-4">
                  <Button onClick={handleDeactivateRequest} isLoading={loading} className="bg-red-500 hover:bg-red-600 text-white border-none h-14">
                    Verify & Deactivate
                  </Button>
                  <Button variant="ghost" onClick={() => setShowDeactivateModal(false)} className="text-bnb-silver">
                    I changed my mind
                  </Button>
                </div>
              </>
            ) : (
              <div className="animate-in slide-in-from-right-4 duration-500">
                <div className="w-20 h-20 bg-bnb-accent/10 rounded-full flex items-center justify-center mx-auto mb-8 text-bnb-accent">
                  <ShieldCheck className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-bnb-cream mb-4">Verification Sent</h2>
                <p className="text-bnb-silver/60 leading-relaxed mb-10 text-sm">
                  A secure deactivation link has been sent to your registered contact method. Please follow the instructions to finalize the process.
                </p>
                <Button onClick={() => { logout(); setShowDeactivateModal(false); }} className="btn-primary w-full h-14">
                  Close & Sign Out
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
