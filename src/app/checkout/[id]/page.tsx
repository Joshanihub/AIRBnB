'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useTranslation } from '@/hooks/useTranslation';
import api from '@/services/api';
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
  ExternalLink,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Toast, ToastType } from '@/components/ui/Toast';
import { format } from 'date-fns';
import { clsx } from 'clsx';

export default function CheckoutPage() {
  const params = useParams();
  const roomId = typeof params?.id === 'string' ? Number(params.id) : NaN;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();
  const { t, formatPrice } = useTranslation();

  const [room, setRoom] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [includeInsurance, setIncludeInsurance] = useState(false);

  const [toast, setToast] = useState<{message: string, type: ToastType, visible: boolean, id?: string}>({
    message: '', type: 'info', visible: false, id: 'checkout-toast'
  });

  const checkIn = searchParams?.get('checkIn');
  const checkOut = searchParams?.get('checkOut');
  const guests = searchParams?.get('guests');

  const fetchRoom = useCallback(async () => {
    if (!Number.isFinite(roomId)) return;
    try {
      const res = await api.get(`/rooms/${roomId}`);
      setRoom(res.data?.data || res.data);
    } catch (err) {
      console.error(err);
    }
  }, [roomId]);

  // Calculate loading state based on room data and roomId validity
  const isLoading = useMemo(() => {
    return Number.isFinite(roomId) && !room;
  }, [roomId, room]);

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  useEffect(() => {
    if (Number.isFinite(roomId)) {
      fetchRoom();
    }
  }, [roomId, fetchRoom]);

  const handleBooking = async () => {
    if (!token || !room) {
      const currentPath = window.location.pathname + window.location.search;
      return router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
    }
    
    // Validate dates are present and valid
    if (!checkIn || !checkOut) {
      setToast({ message: "Missing booking dates. Please go back and select dates.", type: "error", visible: true });
      return;
    }
    
    // Parse and validate date range
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      setToast({ message: "Invalid date format. Please select valid dates.", type: "error", visible: true });
      return;
    }
    
    if (endDate.getTime() <= startDate.getTime()) {
      setToast({ message: "Check-out date must be after check-in date.", type: "error", visible: true });
      return;
    }
    
    setProcessing(true);
    try {
      const res = await api.post('/bookings', {
        room_id: room.id,
        check_in: new Date(checkIn).toISOString(),
        check_out: new Date(checkOut).toISOString(),
        total_amount: room?.price_per_night === 0 ? 0 : total, // FREE rooms pay 0
        currency: room.currency || 'KES',
        is_insured: includeInsurance
      });
      setProcessing(false);
      router.push(`/checkout/payment/${res.data.data?.id || res.data.id}`);
    } catch (err: any) {
      setProcessing(false);
      setToast({ message: err.response?.data?.message || "Booking failed.", type: "error", visible: true });
    }
  };

  if (loading) return <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">Initializing Secure Checkout...</div>;
  if (!Number.isFinite(roomId)) return <div>Invalid room ID</div>;

  // Parse dates robustly
  const parseDate = (dateStr: string) => {
    if (!dateStr) return null;
    
    try {
      // Try parsing as ISO format first
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) return date;
      
      // Try parsing as YYYY-MM-DD format
      if (dateStr.includes('-')) {
        const [year, month, day] = dateStr.split('-').map(Number);
        const parsed = new Date(year, month - 1, day);
        if (!isNaN(parsed.getTime())) return parsed;
      }
    } catch (error) {
      console.error('Date parsing error:', error);
    }
    
    return null;
  };

  const startDate = parseDate(checkIn || '');
  const endDate = parseDate(checkOut || '');
  
  // Validate that check-out is after check-in
  const isValidDateRange = startDate && endDate && endDate.getTime() > startDate.getTime();
  const nights = isValidDateRange ? Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) : 1;
  const baseAccommodation = (room?.price_per_night || 0) * nights;
  const cleaningFee = room?.cleaning_fee || 0;
  const serviceFee = room?.price_per_night === 0 ? 0 : 25; // No service fee for FREE rooms
  const luxuryTax = room?.price_per_night === 0 ? 0 : 45; // No tax for FREE rooms
  const insuranceFee = includeInsurance && room?.price_per_night !== 0 ? 2 : 0; // No insurance for FREE rooms, rounded to 2
  const total = baseAccommodation + cleaningFee + serviceFee + luxuryTax + insuranceFee;

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <Toast id={toast.id || 'checkout-toast'} isVisible={toast.visible} message={toast.message} type={toast.type} />

      <div className="max-w-6xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent mb-10 transition-colors text-[10px] font-bold uppercase tracking-widest">
          <ChevronLeft size={16} /> {t('common.back')}
        </button>

        <div className="grid lg:grid-cols-2 gap-16">
          <div className="space-y-12">
            <div>
              <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">{t('common.confirm')}</h1>
              <p className="text-bnb-silver/40 font-bold uppercase tracking-widest mt-2">Reservation Summary</p>
            </div>

            <section className="space-y-8">
                <div className="flex items-center gap-4">
                <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                <h3 className="text-lg font-bold text-bnb-cream">Stay Details</h3>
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

            {/* 🚀 PREMIUM INSURANCE ADD-ON */}
            <section className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="w-1.5 h-6 bg-bnb-accent rounded-full" />
                    <h3 className="text-lg font-bold text-bnb-cream">{t('addons.insurance')}</h3>
                </div>
                <button
                    onClick={() => setIncludeInsurance(!includeInsurance)}
                    className={clsx(
                        "w-full p-8 rounded-[32px] border transition-all text-left flex items-center justify-between group",
                        includeInsurance ? "bg-bnb-accent/10 border-bnb-accent/30" : "bg-white/[0.02] border-white/5 hover:border-white/10"
                    )}
                >
                    <div className="flex items-center gap-6">
                        <div className={clsx("w-14 h-14 rounded-2xl flex items-center justify-center transition-colors", includeInsurance ? "bg-bnb-accent text-white" : "bg-white/5 text-bnb-silver/40 group-hover:text-bnb-accent")}>
                            <Shield size={28} />
                        </div>
                        <div>
                            <p className="font-bold text-bnb-cream">{t('addons.insurance')}</p>
                            <p className="text-xs text-bnb-silver/60 mt-1">{t('addons.insurance_desc')}</p>
                        </div>
                    </div>
                    <div className={clsx("w-6 h-6 rounded-full border-2 flex items-center justify-center", includeInsurance ? "border-bnb-accent bg-bnb-accent" : "border-white/10")}>
                        {includeInsurance && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                </button>
            </section>

            <Button onClick={handleBooking} isLoading={processing} className="btn-primary w-full h-20 text-xl font-black rounded-[24px]">
                {t('common.confirm_pay')} <ArrowRight className="ml-2" />
            </Button>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-32 glass-panel p-10 rounded-[48px] border-white/10 shadow-2xl bg-bnb-dark/60">
              <div className="flex gap-6 mb-10">
                <div className="w-28 h-20 rounded-2xl overflow-hidden border border-white/10">
                  <Image 
                    src={(room?.images?.[0] as any)?.image_url || room?.images?.[0]} 
                    alt={room?.name || 'Room image'}
                    width={112}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-bnb-cream tracking-tight text-lg">{room?.name}</p>
                  <div className="flex items-center gap-1 text-bnb-accent mt-1">
                    <Star size={14} className="fill-bnb-accent" />
                    <span className="text-xs font-bold">{room?.avgRating?.toFixed(1) || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest border-b border-white/5 pb-4">Price Breakdown</p>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Base Accommodation</span>
                  <span className="font-bold text-bnb-cream">{formatPrice(baseAccommodation)}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Cleaning Fee</span>
                  <span className="font-bold text-bnb-cream">{formatPrice(cleaningFee)}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Service Fee</span>
                  <span className="font-bold text-bnb-cream">{formatPrice(serviceFee)}</span>
                </div>
                <div className="flex justify-between text-bnb-silver/60">
                  <span>Luxury Tax</span>
                  <span className="font-bold text-bnb-cream">{formatPrice(luxuryTax)}</span>
                </div>
                {includeInsurance && (
                    <div className="flex justify-between text-bnb-silver/60">
                        <span>Premium Insurance</span>
                        <span className="font-bold text-bnb-cream">{formatPrice(insuranceFee)}</span>
                    </div>
                )}
                <div className="flex justify-between text-2xl font-black text-bnb-cream pt-6 border-t border-white/5 tracking-tighter mt-4">
                  <span>Total (All fees included)</span>
                  <span className="text-bnb-accent">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
