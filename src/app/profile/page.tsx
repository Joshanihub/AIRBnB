'use client';

import { useState, useEffect, useRef } from 'react';
import {
  User as UserIcon,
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
  ArrowRight,
  Verified,
  Award,
  Globe,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { Button } from '@/components/ui';
import { Input } from '@/components/ui';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/services/api';
import { useTranslation } from '@/hooks/useTranslation';
import { LanguageCode, CurrencyCode } from '@/utils/localeDetection';

export default function ProfilePage() {
  const { user, token, login, logout } = useAuth();
  const { lang, changeLanguage, currency, changeCurrency, t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fullUser, setFullUser] = useState<any>(null);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [tripStats, setTripStats] = useState({ completed: 0, upcoming: 0 });
  const [reviewsWritten, setReviewsWritten] = useState<any[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferred_language: lang,
    preferred_currency: currency
  });

  useEffect(() => {
    const fetchMe = async () => {
        try {
            const res = await api.get('/auth/me');
            setFullUser(res.data);
            setFormData({
                name: res.data.name || '',
                email: res.data.email || '',
                phone: res.data.phone || '',
                preferred_language: (res.data.preferred_language as LanguageCode) || lang,
                preferred_currency: (res.data.preferred_currency as CurrencyCode) || currency
            });
        } catch (err) {
            console.error(err);
        }
    };

    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/my-bookings');
        const bookings = Array.isArray(res.data) ? res.data : [];
        const now = new Date();
        const completed = bookings.filter((b: any) => b.status === 'checked_out' || new Date(b.check_out) < now).length;
        const upcoming = bookings.filter((b: any) => b.status === 'confirmed' && new Date(b.check_in) >= now).length;
        setTripStats({ completed, upcoming });
      } catch (err) {
        console.error('Failed to fetch bookings for profile:', err);
      }
    };

    const fetchReviews = async () => {
      try {
        const res = await api.get('/reviews/my-reviews');
        setReviewsWritten(Array.isArray(res.data) ? res.data : (res.data?.reviews || []));
      } catch (err) {
        console.error('Failed to fetch reviews for profile:', err);
      }
    };

    fetchMe();
    if (token) {
      fetchBookings();
      fetchReviews();
    }
  }, [lang, currency, token]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.patch('/auth/profile', formData);
      setFullUser(res.data.user);

      // Sync global state
      changeLanguage(formData.preferred_language as LanguageCode);
      changeCurrency(formData.preferred_currency as CurrencyCode);

      setShowSuccessToast(true);
      setIsEditing(false);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 lg:px-16 bg-bnb-dark relative">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-10">
        
        {/* Left Column: Trust & Identity */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-8 rounded-[40px] border-white/5 text-center relative overflow-hidden">
            <div className="relative z-10">
              <div className="w-32 h-32 rounded-[40px] bg-white/5 border-4 border-bnb-dark mx-auto overflow-hidden relative">
                {fullUser?.profile_picture_url ? (
                  <Image src={fullUser.profile_picture_url} alt="Profile picture" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-bnb-silver/20">
                    <UserIcon className="w-12 h-12" />
                  </div>
                )}
              </div>
              <div className="mt-6">
                <div className="flex items-center justify-center gap-2">
                    <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">{fullUser?.name || 'Explorer'}</h2>
                    {fullUser?.is_verified && <Verified className="text-bnb-accent" size={20} />}
                </div>
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-[0.2em] mt-1">Trust Score: {fullUser?.trust_score || 0}%</p>
              </div>

              {/* 1️⃣ TRUST AS A PRODUCT: Trust Meter */}
              <div className="mt-8 pt-8 border-t border-white/5 space-y-6 text-left">
                  <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                          <span className="text-bnb-silver/40">Identity Strength</span>
                          <span className="text-bnb-accent">{fullUser?.is_verified ? '100%' : '20%'}</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-bnb-accent transition-all duration-1000" style={{ width: fullUser?.is_verified ? '100%' : '20%' }} />
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                          <Award className="w-4 h-4 text-bnb-accent mb-2" />
                          <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Loyalty</p>
                          <p className="text-lg font-black text-bnb-cream">{fullUser?.loyalty_points || 0}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                          <Globe className="w-4 h-4 text-bnb-accent mb-2" />
                          <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Stays</p>
                          <p className="text-lg font-black text-bnb-cream">{tripStats.completed}</p>
                      </div>
                  </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border-white/5 space-y-4">
              <h3 className="text-xs font-bold text-bnb-cream uppercase tracking-widest">Trust Badges</h3>
              <div className="flex flex-wrap gap-2">
                  {fullUser?.is_verified && <span className="px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full text-[9px] font-bold text-bnb-accent uppercase">Verified Identity</span>}
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-bnb-silver/40 uppercase">New Traveler</span>
              </div>
          </div>
        </div>

        {/* Right Column: Global Profile & Settings */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-10 rounded-[40px] border-white/5">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-xl font-bold text-bnb-cream tracking-tight">Global Profile</h3>
                <p className="text-xs text-bnb-silver/40 font-bold uppercase tracking-widest mt-1">Adaptive account preferences</p>
              </div>
              <Button variant="ghost" onClick={() => setIsEditing(!isEditing)} className="text-bnb-accent text-xs font-bold uppercase tracking-widest">
                {isEditing ? 'Cancel' : 'Edit Settings'}
              </Button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <Input label="Full Name" value={formData.name} disabled={!isEditing} onChange={e => setFormData({...formData, name: e.target.value})} />
                <Input label="Email" value={formData.email} disabled={!isEditing} onChange={e => setFormData({...formData, email: e.target.value})} />

                {/* 4️⃣ GLOBAL-READY: Local Settings */}
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Preferred Language</label>
                    <select
                        disabled={!isEditing}
                        value={formData.preferred_language}
                        onChange={e => setFormData({...formData, preferred_language: e.target.value as LanguageCode})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 h-14 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
                    >
                        <option value="en">English (US)</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                        <option value="zh">Mandarin</option>
                        <option value="de">Deutsch</option>
                        <option value="ja">日本語</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest ml-1">Native Currency</label>
                    <select
                        disabled={!isEditing}
                        value={formData.preferred_currency}
                        onChange={e => setFormData({...formData, preferred_currency: e.target.value as CurrencyCode})}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl px-6 h-14 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
                    >
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="KES">KES - Kenya Shilling</option>
                        <option value="JPY">JPY - Japanese Yen</option>
                        <option value="GBP">GBP - British Pound</option>
                        <option value="CNY">CNY - Chinese Yuan</option>
                    </select>
                </div>
              </div>

              {isEditing && (
                <div className="pt-6">
                  <Button type="submit" isLoading={loading} className="btn-primary px-12 h-14 gap-2">
                    <Save className="w-4 h-4" /> Sync Preferences
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Quick Actions */}
          <div className="glass-panel p-8 rounded-[32px] border-white/5">
            <h3 className="text-lg font-bold text-bnb-cream mb-6">Quick Actions</h3>
            <div className="space-y-4">
              <Link href="/chat" className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <MessageSquare size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-bnb-cream">Messages</p>
                    <p className="text-xs text-bnb-silver/40">Chat with hosts or Mira AI</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-bnb-silver/40" />
              </Link>
            </div>
          </div>

          {/* Profile Sections */}
          <div className="space-y-8">
            {/* About Me Section */}
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-bnb-cream">About me</h3>
                <Button variant="ghost" className="text-bnb-accent text-xs font-bold uppercase tracking-widest">
                  Edit
                </Button>
              </div>
              <div className="space-y-4">
                <p className="text-bnb-silver/60">
                  Tell your hosts and guests about yourself. Share your interests, travel style, and what makes you a great guest or host.
                </p>
                <div className="p-4 bg-white/5 rounded-2xl border border-dashed border-white/10">
                  <p className="text-bnb-silver/40 text-sm text-center">
                    No bio added yet. Click Edit to add your about me section.
                  </p>
                </div>
              </div>
            </div>

            {/* Past Trips Section */}
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-bnb-cream">Past trips</h3>
                <Link href="/my-bookings" className="text-xs font-bold text-bnb-accent uppercase tracking-widest hover:underline">View All</Link>
              </div>
              <div className="space-y-4">
                <p className="text-bnb-silver/60">
                  Your travel history and upcoming trips.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-bnb-accent font-bold text-2xl">{tripStats.completed}</p>
                    <p className="text-bnb-silver/40 text-sm">Trips completed</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-bnb-accent font-bold text-2xl">{tripStats.upcoming}</p>
                    <p className="text-bnb-silver/40 text-sm">Upcoming trips</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Connections Section */}
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-bnb-cream">Connections</h3>
                <span className="text-bnb-silver/40 text-sm">Guest</span>
              </div>
              <div className="space-y-4">
                <p className="text-bnb-silver/60">
                  Complete your profile to help other hosts and guests get to know you.
                </p>
                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-bnb-accent/20 flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-bnb-accent" />
                    </div>
                    <div>
                      <p className="font-bold text-bnb-cream">Complete your profile</p>
                      <p className="text-xs text-bnb-silver/40">
                        Your Airbnb profile is an important part of every reservation.
                      </p>
                    </div>
                  </div>
                  <Button className="w-full bg-bnb-accent text-white">
                    Get started
                  </Button>
                </div>
              </div>
            </div>

            {/* Reviews I've Written */}
            <div className="glass-panel p-8 rounded-[32px] border-white/5">
              <h3 className="text-lg font-bold text-bnb-cream mb-6">Reviews I&apos;ve written ({reviewsWritten.length})</h3>
              <div className="space-y-4">
                {reviewsWritten.length === 0 ? (
                  <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-bnb-silver/40 text-sm text-center">
                      No reviews yet. After your first trip, you can share your experience.
                    </p>
                  </div>
                ) : (
                  reviewsWritten.slice(0, 3).map((review: any) => (
                    <div key={review.id} className="p-4 bg-white/5 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map(s => (
                            <span key={s} className={`text-xs ${s <= review.rating ? 'text-bnb-accent' : 'text-white/10'}`}>★</span>
                          ))}
                        </div>
                        <span className="text-[10px] text-bnb-silver/40">{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                      {review.comment && <p className="text-sm text-bnb-silver/60 line-clamp-2">{review.comment}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* GDPR / Legal */}
          <div className="glass-panel p-8 rounded-[32px] border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                      <ShieldCheck size={24} />
                  </div>
                  <div>
                      <p className="font-bold text-bnb-cream">Data & Privacy Control</p>
                      <p className="text-xs text-bnb-silver/40">Export your data or request account deletion per GDPR/CCPA.</p>
                  </div>
              </div>
              <Button variant="ghost" className="text-bnb-silver/40 hover:text-red-400">Manage Data</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
