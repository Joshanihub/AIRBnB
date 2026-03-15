'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { protectionAPI } from '@/services/platform-api';
import {
  ShieldCheck, ArrowLeft, Star, Clock, Phone, AlertTriangle, Home, Umbrella, Check,
  FileText, Upload, DollarSign, MessageCircle, ChevronRight, Info, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toast, ToastType } from '@/components/ui/Toast';

const GUEST_COVERS = [
  { title: 'Booking Protection Guarantee', desc: "If your host cancels within 30 days of your trip, we find a comparable or better home, or we refund you.", maxAmount: 300000 },
  { title: 'Check-In Guarantee', desc: "If you can't check in and the host can't resolve it, we find you a comparable home or give you a full refund.", maxAmount: 500000 },
  { title: 'Accuracy Guarantee', desc: "If your listing has serious issues like incorrect amenities or wrong location, we'll find a new place or refund you.", maxAmount: 300000 },
  { title: '24-Hour Safety Line', desc: "Access our team around the clock whenever you feel unsafe — we're always just a call away.", maxAmount: 0 },
];

const HOST_COVERS = [
  { title: 'Property Damage Protection', desc: 'Up to $10,000 in coverage for damage to your home and belongings caused by guests.', maxAmount: 1000000 },
  { title: 'Income Loss Protection', desc: 'Covered if a guest or their animal damages your home and forces you to cancel upcoming bookings.', maxAmount: 300000 },
  { title: 'Liability Insurance', desc: 'Up to $1,000,000 in protection if a guest is injured or their belongings are damaged during a stay.', maxAmount: 1000000 },
  { title: 'Pet Damage Protection', desc: 'Coverage for damage caused by guests\' pets during their stay.', maxAmount: 100000 },
];

export default function AirCoverPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'guest' | 'host' | 'claim'>('guest');
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userClaims, setUserClaims] = useState<any[]>([]);

  // Claim form state
  const [claimForm, setClaimForm] = useState({
    bookingId: '',
    type: 'property_damage',
    amount: '',
    currency: 'USD',
    description: '',
    evidenceUrls: [] as string[],
  });

  const [toast, setToast] = useState<{ message: string; type: ToastType; visible: boolean }>({
    message: '', type: 'info', visible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    if (user && token) {
      loadUserClaims();
    }
  }, [user, token]);

  const loadUserClaims = async () => {
    try {
      const claims = await protectionAPI.getClaims();
      setUserClaims(claims);
    } catch (error) {
      console.error('Failed to load claims:', error);
    }
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login?redirect=/aircover');
      return;
    }

    setLoading(true);
    try {
      const result = await protectionAPI.submitClaim({
        bookingId: parseInt(claimForm.bookingId),
        type: claimForm.type,
        amount: Math.round(parseFloat(claimForm.amount) * 100), // Convert to cents
        currency: claimForm.currency,
        description: claimForm.description,
        evidenceUrls: claimForm.evidenceUrls,
      });

      showToast('Claim submitted successfully! You will receive updates within 24-48 hours.', 'success');
      setShowClaimForm(false);
      setClaimForm({
        bookingId: '',
        type: 'property_damage',
        amount: '',
        currency: 'USD',
        description: '',
        evidenceUrls: [],
      });
      loadUserClaims();
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Failed to submit claim', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'text-yellow-400 bg-yellow-400/10';
      case 'under_review': return 'text-blue-400 bg-blue-400/10';
      case 'approved': return 'text-green-400 bg-green-400/10';
      case 'rejected': return 'text-red-400 bg-red-400/10';
      case 'paid': return 'text-bnb-accent bg-bnb-accent/10';
      default: return 'text-bnb-silver bg-bnb-silver/10';
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-20 px-6">
      <Toast
        id="aircover-toast"
        isVisible={toast.visible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, visible: false })}
      />

      <div className="max-w-5xl mx-auto">
        <Link href="/support" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to support
        </Link>

        {/* Hero */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 rounded-3xl bg-bnb-accent/15 flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-10 h-10 text-bnb-accent" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-bnb-cream tracking-tighter mb-4">
            AirCover
          </h1>
          <p className="text-xl text-bnb-silver/60 max-w-2xl mx-auto leading-relaxed">
            Total protection for guests and hosts — included with every booking at no extra cost.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-10">
          {[
            { id: 'guest', label: 'For Guests', icon: Umbrella },
            { id: 'host', label: 'For Hosts', icon: Home },
            { id: 'claim', label: 'File a Claim', icon: FileText },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                if (tab.id === 'claim') setShowClaimForm(true);
              }}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all ${
                activeTab === tab.id
                  ? 'bg-bnb-accent text-white'
                  : 'glass-panel border-white/5 text-bnb-silver hover:text-bnb-cream'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Guest Coverage */}
        {activeTab === 'guest' && (
          <section className="mb-12">
            <p className="text-bnb-silver/60 mb-8 leading-relaxed text-center max-w-2xl mx-auto">
              Every time you book, you&apos;re covered from the moment you check in until the moment you leave.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {GUEST_COVERS.map((item, i) => (
                <div key={i} className="glass-panel border border-bnb-silver/10 rounded-2xl p-6 hover:border-bnb-accent/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-400/15 flex items-center justify-center flex-shrink-0">
                      <Check className="w-6 h-6 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-bnb-cream text-lg mb-2">{item.title}</h3>
                      <p className="text-bnb-silver/60 text-sm leading-relaxed mb-3">{item.desc}</p>
                      {item.maxAmount > 0 && (
                        <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                          Coverage up to ${(item.maxAmount / 100).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Host Coverage */}
        {activeTab === 'host' && (
          <section className="mb-12">
            <p className="text-bnb-silver/60 mb-8 leading-relaxed text-center max-w-2xl mx-auto">
              Your home is one of your most valuable assets. AirCover gives you world-class protection.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {HOST_COVERS.map((item, i) => (
                <div key={i} className="glass-panel border border-bnb-silver/10 rounded-2xl p-6 hover:border-bnb-accent/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-bnb-accent/15 flex items-center justify-center flex-shrink-0">
                      <Check className="w-6 h-6 text-bnb-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-bnb-cream text-lg mb-2">{item.title}</h3>
                      <p className="text-bnb-silver/60 text-sm leading-relaxed mb-3">{item.desc}</p>
                      <p className="text-xs font-bold text-bnb-accent uppercase tracking-wider">
                        Coverage up to ${(item.maxAmount / 100).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Claim Form */}
        {activeTab === 'claim' && (
          <section className="mb-12">
            {!user ? (
              <div className="text-center glass-panel border border-white/10 rounded-3xl p-12">
                <ShieldCheck className="w-16 h-16 text-bnb-accent mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-bnb-cream mb-4">Sign in to file a claim</h2>
                <p className="text-bnb-silver/60 mb-8">You need to be signed in to submit a protection claim.</p>
                <Button
                  onClick={() => router.push('/login?redirect=/aircover')}
                  className="btn-primary px-8 py-4 rounded-2xl"
                >
                  Sign In <ChevronRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            ) : showClaimForm ? (
              <div className="glass-panel border border-white/10 rounded-3xl p-8">
                <h2 className="text-2xl font-bold text-bnb-cream mb-6">Submit a Protection Claim</h2>
                <form onSubmit={handleSubmitClaim} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">
                        Booking ID
                      </label>
                      <input
                        type="number"
                        value={claimForm.bookingId}
                        onChange={(e) => setClaimForm({ ...claimForm, bookingId: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                        placeholder="Enter your booking ID"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">
                        Claim Type
                      </label>
                      <select
                        value={claimForm.type}
                        onChange={(e) => setClaimForm({ ...claimForm, type: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                      >
                        <option value="property_damage">Property Damage</option>
                        <option value="liability">Liability</option>
                        <option value="cancellation">Cancellation</option>
                        <option value="trip_interruption">Trip Interruption</option>
                        <option value="income_protection">Income Protection</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">
                        Claim Amount ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={claimForm.amount}
                        onChange={(e) => setClaimForm({ ...claimForm, amount: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">
                        Currency
                      </label>
                      <select
                        value={claimForm.currency}
                        onChange={(e) => setClaimForm({ ...claimForm, currency: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none"
                      >
                        <option value="USD">USD</option>
                        <option value="KES">KES</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-bnb-silver/60 uppercase tracking-wider mb-2">
                      Description
                    </label>
                    <textarea
                      value={claimForm.description}
                      onChange={(e) => setClaimForm({ ...claimForm, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-bnb-cream focus:border-bnb-accent outline-none min-h-[120px]"
                      placeholder="Describe what happened in detail..."
                      required
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      onClick={() => setShowClaimForm(false)}
                      className="flex-1 py-4 border border-white/10 text-bnb-silver rounded-xl hover:text-bnb-cream"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-4 bg-bnb-accent text-white rounded-xl font-bold hover:bg-bnb-accent/90"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" /> Submitting...
                        </>
                      ) : (
                        'Submit Claim'
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                {/* Existing Claims */}
                {userClaims.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-bnb-cream mb-4">Your Claims</h3>
                    <div className="space-y-4">
                      {userClaims.map((claim: any) => (
                        <div key={claim.id} className="glass-panel border border-white/10 rounded-2xl p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-bold text-bnb-cream">Claim #{claim.id}</p>
                              <p className="text-sm text-bnb-silver/60">
                                Booking #{claim.booking_id} • {claim.type.replace('_', ' ')}
                              </p>
                              <p className="text-sm text-bnb-silver/60 mt-1">
                                Amount: ${(claim.amount / 100).toLocaleString()} {claim.currency}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(claim.status)}`}>
                              {claim.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* File New Claim */}
                <div className="text-center glass-panel border border-white/10 rounded-3xl p-12">
                  <FileText className="w-16 h-16 text-bnb-accent mx-auto mb-6" />
                  <h2 className="text-2xl font-bold text-bnb-cream mb-4">File a New Claim</h2>
                  <p className="text-bnb-silver/60 mb-8 max-w-md mx-auto">
                    Submit a protection claim for property damage, cancellation issues, or other covered incidents.
                  </p>
                  <Button
                    onClick={() => setShowClaimForm(true)}
                    className="btn-primary px-8 py-4 rounded-2xl"
                  >
                    Start New Claim <ChevronRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* How it works */}
        <section className="glass-panel border border-bnb-silver/10 rounded-3xl p-8">
          <h2 className="text-2xl font-bold text-bnb-cream mb-6">How the claims process works</h2>
          <div className="space-y-6">
            {[
              { step: '1', title: 'Report within 72 hours', desc: 'Document the issue with photos and submit your claim through this portal.' },
              { step: '2', title: 'We review your case', desc: 'Our dedicated AirCover team reviews your case typically within 24–48 hours.' },
              { step: '3', title: 'Get resolution', desc: 'We process your claim and issue payment or find alternative accommodations.' },
            ].map((step, i) => (
              <div key={i} className="flex gap-5">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent text-white flex items-center justify-center font-black text-lg flex-shrink-0">
                  {step.step}
                </div>
                <div>
                  <h3 className="font-semibold text-bnb-cream mb-1">{step.title}</h3>
                  <p className="text-bnb-silver/60 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-white/5">
            <div className="flex items-center gap-4 text-bnb-silver/60">
              <Phone className="w-5 h-5 text-bnb-accent" />
              <p className="text-sm">
                <span className="font-bold text-bnb-cream">Emergency Hotline:</span> Available 24/7 for urgent safety issues
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}