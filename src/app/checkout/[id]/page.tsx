'use client';

import React, { useState, useMemo } from 'react';
import { rooms } from '@/services/mockData';
import { notFound, useRouter, useSearchParams } from 'next/navigation';
import {
  CreditCard,
  ShieldCheck,
  Smartphone,
  ChevronLeft,
  User,
  Mail,
  Phone,
  Calendar,
  Users,
  MapPin,
  ChevronRight,
  AlertCircle,
  Clock,
  Shield,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import clsx from 'clsx';

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = parseInt(searchParams.get('guests') || '1');

  const roomId = parseInt(id);
  const room = rooms.find((r) => r.id === roomId);

  const [step, setStep] = useState(1); // 1: Guest Info, 2: Review & Pay
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card'>('mpesa');

  // Form State
  const [guestInfo, setGuestInfo] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  if (!room) notFound();

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 5;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [checkIn, checkOut]);

  const pricePerNight = room.price_per_night;
  const serviceFee = 25;
  const cleaningFee = 15;
  const total = (pricePerNight * nights) + serviceFee + cleaningFee;

  const handlePayment = async () => {
    setIsProcessing(true);
    // Simulate real-world payment delay and automation
    setTimeout(() => {
      setIsProcessing(false);
      router.push(`/checkout/success?id=${room.id}&total=${total}&checkIn=${checkIn}&checkOut=${checkOut}`);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : router.back()}
            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-bnb-silver hover:text-bnb-accent transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter">
            {step === 1 ? 'Confirm your details' : 'Review and pay'}
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            {/* Step Indicators */}
            <div className="flex gap-4">
              {[1, 2].map((s) => (
                <div key={s} className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className={clsx("h-full transition-all duration-500", step >= s ? "bg-bnb-accent" : "w-0")} />
                </div>
              ))}
            </div>

            {step === 1 ? (
              <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                <div className="glass-panel p-8 rounded-[32px] border-white/5 space-y-6">
                  <h2 className="text-xl font-bold text-bnb-cream">Your information</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <Input label="Full Name" value={guestInfo.name} onChange={e => setGuestInfo({...guestInfo, name: e.target.value})} icon={User} required />
                    <Input label="Email Address" value={guestInfo.email} onChange={e => setGuestInfo({...guestInfo, email: e.target.value})} icon={Mail} required />
                    <Input label="Phone Number" value={guestInfo.phone} onChange={e => setGuestInfo({...guestInfo, phone: e.target.value})} icon={Phone} required />
                  </div>
                  <section className="p-6 rounded-2xl bg-bnb-accent/5 border border-bnb-accent/10 flex gap-4">
                    <ShieldCheck className="text-bnb-accent shrink-0" size={24} />
                    <p className="text-xs text-bnb-silver/60 leading-relaxed">Your data is secured with end-to-end encryption. We only share essential details with the host after a successful booking.</p>
                  </section>
                </div>

                <div className="glass-panel p-8 rounded-[32px] border-white/5 space-y-6">
                  <h2 className="text-xl font-bold text-bnb-cream">Choose how to pay</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <button
                      onClick={() => setPaymentMethod('mpesa')}
                      className={clsx("p-6 rounded-2xl border-2 flex items-center justify-between transition-all", paymentMethod === 'mpesa' ? "border-bnb-accent bg-bnb-accent/5" : "border-white/5 bg-white/5 hover:border-white/10")}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white font-bold">M</div>
                        <div className="text-left">
                          <p className="font-bold text-bnb-cream">M-Pesa</p>
                          <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Mobile Payment</p>
                        </div>
                      </div>
                      <div className={clsx("w-5 h-5 rounded-full border-2 flex items-center justify-center", paymentMethod === 'mpesa' ? "border-bnb-accent" : "border-bnb-silver/20")}>
                        {paymentMethod === 'mpesa' && <div className="w-2.5 h-2.5 rounded-full bg-bnb-accent" />}
                      </div>
                    </button>

                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={clsx("p-6 rounded-2xl border-2 flex items-center justify-between transition-all", paymentMethod === 'card' ? "border-bnb-accent bg-bnb-accent/5" : "border-white/5 bg-white/5 hover:border-white/10")}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-bnb-silver">
                          <CreditCard size={20} />
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-bnb-cream">Credit Card</p>
                          <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Visa / Mastercard</p>
                        </div>
                      </div>
                      <div className={clsx("w-5 h-5 rounded-full border-2 flex items-center justify-center", paymentMethod === 'card' ? "border-bnb-accent" : "border-bnb-silver/20")}>
                        {paymentMethod === 'card' && <div className="w-2.5 h-2.5 rounded-full bg-bnb-accent" />}
                      </div>
                    </button>
                  </div>
                </div>

                <Button onClick={() => setStep(2)} className="btn-primary w-full h-16 text-lg gap-2">
                  Review booking <ChevronRight size={20} />
                </Button>
              </section>
            ) : (
              <section className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                <div className="glass-panel p-8 rounded-[32px] border-white/5 space-y-8">
                  <h2 className="text-xl font-bold text-bnb-cream">Review details</h2>

                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Dates</p>
                      <div className="flex items-center gap-3 text-bnb-cream font-bold">
                        <Calendar size={18} className="text-bnb-accent" />
                        {checkIn} — {checkOut}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Guests</p>
                      <div className="flex items-center gap-3 text-bnb-cream font-bold">
                        <Users size={18} className="text-bnb-accent" />
                        {guests} Guest{guests > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="h-[1px] w-full bg-white/5" />

                  <div className="space-y-4">
                    <h3 className="font-bold text-bnb-cream">Cancellation policy</h3>
                    <p className="text-sm text-bnb-silver/60 leading-relaxed">
                      Free cancellation for 48 hours. After that, cancel before 3:00 PM on <strong>{checkIn}</strong> and get a 50% refund, minus the service fee.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-white/5 border border-white/5 flex gap-4">
                    <Clock className="text-bnb-accent shrink-0" size={24} />
                    <div>
                      <p className="text-sm font-bold text-bnb-cream">Your dates are locked</p>
                      <p className="text-xs text-bnb-silver/60 mt-1">We've reserved these dates for you for the next 15 minutes while you complete your payment.</p>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'mpesa' && (
                  <div className="glass-panel p-8 rounded-[32px] border-bnb-accent/20 bg-bnb-accent/[0.02] space-y-6">
                    <div className="flex items-center gap-3">
                      <Smartphone size={24} className="text-bnb-accent" />
                      <h3 className="font-bold text-bnb-cream">M-Pesa STK Push</h3>
                    </div>
                    <p className="text-sm text-bnb-silver/60 leading-relaxed">
                      We will send a secure payment prompt to <strong>{guestInfo.phone}</strong>. Please have your phone ready to enter your M-Pesa PIN.
                    </p>
                  </div>
                )}

                <Button
                  onClick={handlePayment}
                  isLoading={isProcessing}
                  className="btn-primary w-full h-16 text-lg gap-2 shadow-xl shadow-bnb-accent/20"
                >
                  {isProcessing ? 'Processing payment...' : `Pay $${total}`}
                </Button>

                <p className="text-[10px] text-bnb-silver/30 text-center uppercase font-bold tracking-[0.2em] flex items-center justify-center gap-2">
                  <Shield size={12} /> Secure transaction powered by Safaricom Daraja
                </p>
              </section>
            )}
          </div>

          {/* Sidebar Summary */}
          <div className="lg:col-span-1">
            <div className="glass-panel p-8 rounded-[40px] border-white/5 sticky top-32 space-y-8">
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-2xl overflow-hidden glass-panel border-white/10 shrink-0">
                  <img src={room.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">{room.address || 'Entire home'}</p>
                  <h3 className="font-bold text-bnb-cream line-clamp-2 leading-tight">{room.name}</h3>
                  <div className="flex items-center gap-1 text-bnb-accent mt-2">
                    <Star size={12} className="fill-bnb-accent" />
                    <span className="text-xs font-bold text-bnb-cream">4.9</span>
                    <span className="text-[10px] text-bnb-silver/40">(128)</span>
                  </div>
                </div>
              </div>

              <div className="h-[1px] w-full bg-white/5" />

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-bnb-cream">Price details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm text-bnb-silver/60">
                    <span>${pricePerNight} x {nights} nights</span>
                    <span className="text-bnb-cream font-bold">${pricePerNight * nights}</span>
                  </div>
                  <div className="flex justify-between text-sm text-bnb-silver/60">
                    <span>Cleaning fee</span>
                    <span className="text-bnb-cream font-bold">${cleaningFee}</span>
                  </div>
                  <div className="flex justify-between text-sm text-bnb-silver/60">
                    <span>Service fee</span>
                    <span className="text-bnb-cream font-bold">${serviceFee}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5 flex justify-between items-center text-xl font-bold text-bnb-cream">
                <span>Total (USD)</span>
                <span className="text-bnb-accent">${total}</span>
              </div>

              {step === 2 && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
                  <Clock size={16} className="text-bnb-silver/40" />
                  <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-wider">Prices may change based on demand</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
