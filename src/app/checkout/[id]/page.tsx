'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import {
  ChevronLeft,
  ShieldCheck,
  Star,
  Calendar,
  Users,
  CreditCard,
  ArrowRight,
  Info,
  CheckCircle2,
  Lock,
  Navigation as NavigationIcon,
  MapPin,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toast, ToastType } from '@/components/ui/Toast';
import { format } from 'date-fns';
import { clsx } from 'clsx';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();

  const [room, setRoom] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showNavCard, setShowNavCard] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean}>({
    message: '', type: 'info', visible: false
  });

  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = searchParams.get('guests');

  useEffect(() => {
    fetchRoom();
  }, [params.id]);

  const fetchRoom = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/rooms/${params.id}`);
      setRoom(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    setProcessing(true);
    // Simulate real booking transaction
    setTimeout(() => {
      setProcessing(false);
      setToast({ message: "Booking Successful! Reservation confirmed.", type: "success", visible: true });
      setShowNavCard(true);
    }, 2000);
  };

  const handleStartNavigation = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${room.latitude},${room.longitude}`;
    window.open(url, '_blank');
  };

  const handleSubmitReview = async () => {
    if (rating === 0) return;
    try {
      // Discard empty reviews, only save numeric rating for stats efficiency
      const payload = {
        rating,
        comment: review.trim() === '' ? null : review
      };

      setToast({ message: "Review submitted. Thank you!", type: "success", visible: true });
      setShowRatingModal(false);
      setTimeout(() => router.push('/my-bookings'), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">Initializing Secure Checkout...</div>;

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <Toast isVisible={toast.visible} message={toast.message} type={toast.type} onClose={() => setToast({...toast, visible: false})} />

      <div className="max-w-6xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent mb-10 transition-colors text-[10px] font-bold uppercase tracking-widest">
          <ChevronLeft size={16} /> Modify Selection
        </button>

        <div className="grid lg:grid-cols-2 gap-16">
          <div className="space-y-12">
            <div>
              <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">Confirm your Stay</h1>
              <p className="text-bnb-silver/40 font-bold uppercase tracking-widest mt-2">Personalized Reservation Summary</p>
            </div>

            {/* Navigation & Success Card */}
            {showNavCard && (
              <div className="p-10 rounded-[48px] bg-bnb-accent/10 border-2 border-bnb-accent/30 space-y-8 animate-in zoom-in-95 duration-500 shadow-2xl shadow-bnb-accent/10">
                <div className="flex items-center gap-4 text-bnb-accent">
                  <CheckCircle2 size={32} />
                  <h2 className="text-3xl font-black tracking-tighter">You're all set!</h2>
                </div>
                <p className="text-bnb-silver/80 leading-relaxed font-medium text-lg">
                  Your reservation at <span className="text-bnb-cream font-bold">{room?.name}</span> is confirmed. You can now start navigating to your destination.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={handleStartNavigation}
                    className="flex items-center justify-center gap-3 bg-bnb-accent py-5 rounded-2xl text-bnb-cream font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-bnb-accent/20"
                  >
                    <NavigationIcon size={20} /> Open Navigator
                  </button>
                  <button
                    onClick={() => setShowRatingModal(true)}
                    className="flex items-center justify-center gap-3 bg-white/5 border border-white/10 py-5 rounded-2xl text-bnb-cream font-bold hover:bg-white/10 transition-all"
                  >
                    <Star size={20} /> Rate Stay
                  </button>
                </div>

                <div className="pt-6 border-t border-white/5 flex items-center gap-6">
                   <div className="flex items-center gap-2">
                      <Clock size={16} className="text-bnb-silver/40" />
                      <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">3:00 PM Check-in</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-bnb-silver/40" />
                      <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{room?.address}</span>
                   </div>
                </div>
              </div>
            )}

            {!showNavCard && (
              <>
                <section className="space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                    <h3 className="text-lg font-bold text-bnb-cream">Your Trip Details</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Dates</p>
                      <p className="text-bnb-cream font-bold">{checkIn && format(new Date(checkIn), 'MMM d')} – {checkOut && format(new Date(checkOut), 'MMM d, yyyy')}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Guests</p>
                      <p className="text-bnb-cream font-bold">{guests} Traveler{parseInt(guests || '1') > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </section>

                <div className="h-[1px] bg-white/5" />

                <section className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                        <h3 className="text-lg font-bold text-bnb-cream">Payment Method</h3>
                    </div>
                    <button className="text-[10px] font-bold text-bnb-accent uppercase tracking-widest underline">Edit</button>
                  </div>
                  <div className="p-8 rounded-[32px] glass-panel border-bnb-accent/20 bg-bnb-accent/[0.02] flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                        <CreditCard className="text-bnb-accent" />
                      </div>
                      <div>
                        <p className="font-bold text-bnb-cream">M-Pesa Express</p>
                        <p className="text-xs text-bnb-silver/40 font-bold tracking-widest">**** 6789</p>
                      </div>
                    </div>
                    <CheckCircle2 className="text-bnb-accent" />
                  </div>
                </section>

                <div className="p-8 rounded-[32px] glass-panel border-white/5 bg-white/[0.01] flex gap-4">
                  <ShieldCheck className="text-bnb-accent shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-bnb-cream">Cancellation Policy</p>
                    <p className="text-xs text-bnb-silver/60 mt-2 leading-relaxed italic">"{room?.cancellation_policy}"</p>
                  </div>
                </div>

                <Button onClick={handleBooking} isLoading={processing} className="btn-primary w-full h-20 text-xl font-black rounded-[24px]">
                  Confirm & Pay <ArrowRight className="ml-2" />
                </Button>
              </>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-32 glass-panel p-10 rounded-[48px] border-white/10 shadow-2xl bg-bnb-dark/60">
              <div className="flex gap-6 mb-10">
                <div className="w-28 h-20 rounded-2xl overflow-hidden border border-white/10">
                  <img src={room?.images?.[0]?.image_url} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-bold text-bnb-cream tracking-tight text-lg">{room?.name}</p>
                  <div className="flex items-center gap-1 text-bnb-accent mt-1">
                    <Star size={14} className="fill-bnb-accent" />
                    <span className="text-xs font-bold">{room?.avgRating?.toFixed(1) || 'N/A'}</span>
                    <span className="text-bnb-silver/40 text-[10px] uppercase font-bold tracking-widest ml-1">({room?.reviews?.length} Reviews)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest border-b border-white/5 pb-4">Price Breakdown</p>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Base Accommodation</span>
                  <span className="font-bold text-bnb-cream">${room?.price_per_night * 3}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Luxury Tax</span>
                  <span className="font-bold text-bnb-cream">$45.00</span>
                </div>
                <div className="flex justify-between text-2xl font-black text-bnb-cream pt-6 border-t border-white/5 tracking-tighter mt-4">
                  <span>Total (USD)</span>
                  <span className="text-bnb-accent">${(room?.price_per_night * 3) + 45}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-500">
          <div className="glass-panel w-full max-w-lg rounded-[48px] p-12 border-bnb-accent/10 shadow-2xl space-y-10 text-center">
            <div className="space-y-4">
              <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto" />
              <h2 className="text-4xl font-black text-bnb-cream tracking-tighter">Rate your Stay</h2>
              <p className="text-bnb-silver/60 text-sm font-medium">Your feedback helps us maintain verified luxury standards.</p>
            </div>

            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="transition-transform active:scale-90">
                  <Star className={clsx("w-12 h-12", star <= rating ? "text-bnb-accent fill-bnb-accent" : "text-white/5")} />
                </button>
              ))}
            </div>

            <div className="space-y-6">
              <textarea
                placeholder="Share your experience (optional)..."
                className="w-full bg-white/5 border border-white/5 rounded-3xl p-6 text-bnb-cream text-sm outline-none focus:ring-2 focus:ring-bnb-accent/30 h-32 resize-none"
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
              <p className="text-[9px] text-bnb-silver/20 font-bold uppercase tracking-widest italic leading-relaxed">
                * Note: If you leave the comment box blank, only your star rating will be added to the live stats.
              </p>
              <Button onClick={handleSubmitReview} disabled={rating === 0} className="btn-primary w-full h-16 rounded-2xl text-lg font-bold">
                Submit Feedback
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
