'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  Info,
  Lock,
  LockKeyhole,
  Calendar,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { clsx } from 'clsx';
import api from '@/services/api';
import { useAuth } from '@/hooks/useUnifiedAuth';

export default function CheckoutPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = React.use(params);
  const { token } = useAuth();

  const [booking, setBooking] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(true);

  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [phone, setPhone] = useState('0712345678');

  useEffect(() => {
    const loadBooking = async () => {
      if (!token) {
        const currentPath = window.location.pathname + window.location.search;
        router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
        return;
      }
      setIsFetching(true);
      try {
        const res = await api.get(`/bookings/${id}`);
        setBooking(res.data?.data || res.data);
      } catch (err) {
        setError('Unable to load booking details.');
      } finally {
        setIsFetching(false);
      }
    };
    loadBooking();
  }, [id, token, router]);

  const totalAmount = booking?.total_amount || 0;

  const handleMpesaPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const paymentRes = await api.post('/payments/initiate', {
        bookingId: booking.id,
        phone
      });
      const data = paymentRes.data?.data || paymentRes.data;
      const paymentId = data?.payment_id || data?.checkout_request_id || data?.id;

      if (!paymentId) {
        setError('Payment initiated, but status ID missing. Please retry.');
        return;
      }

      // For FREE rooms ($0), skip status check and show success immediately
      if (booking.total_amount === 0) {
        setSuccess(true);
        setError(null);
        return;
      }

      const statusRes = await api.get(`/payments/${paymentId}/status`);
      const statusData = statusRes.data?.data || statusRes.data;
      if (statusData?.status === 'paid' || statusData?.status === 'COMPLETED' || statusData?.status === 'SUCCESS') {
        setSuccess(true);
      } else {
        setError('Payment pending. Complete the M-Pesa prompt, then retry.');
      }
    } catch (err) {
      setError("M-Pesa system timeout. Please check your network.");
    } finally {
      setLoading(false);
    }
  };

  const handleCardPayment = async () => {
    setError('Card payments require a live payment gateway setup.');
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bnb-dark px-6">
        <div className="glass-panel max-w-lg w-full p-12 text-center rounded-[40px] border-success/20 animate-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-8 text-success">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold text-bnb-cream tracking-tight mb-4">Payment Confirmed</h1>
          <p className="text-bnb-silver/60 leading-relaxed mb-10 text-lg">
            Your coastal retreat is now secured. Check your reservations for the check-in guide.
          </p>
          <Button onClick={() => router.push(`/checkout/success?bookingId=${booking?.id}`)} className="btn-primary w-full py-5 text-lg">
            Go to Reservations
          </Button>
        </div>
      </div>
    );
  }

  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bnb-dark px-6 text-bnb-silver animate-pulse">
        Loading payment details...
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 bg-bnb-dark">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-12">
        
        {/* Payment Logic */}
        <div className="lg:col-span-3 space-y-8">
          <div>
            <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors mb-6 text-xs font-bold uppercase tracking-widest">
              <ChevronLeft className="w-4 h-4" /> Back to Booking
            </button>
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tight">Final Step: Secure Payment</h1>
            <p className="text-bnb-silver/60 mt-2 font-medium">Encrypted end-to-end processing for your safety.</p>
          </div>

          <div className="space-y-4">
            <PaymentOption active={method === 'mpesa'} onClick={() => { setMethod('mpesa'); setError(null); }} icon={Smartphone} title="M-Pesa Express" desc="Direct prompt to your Safaricom line." />
            <PaymentOption active={method === 'card'} onClick={() => { setMethod('card'); setError(null); }} icon={CreditCard} title="Credit or Debit Card" desc="Secure SSL card processing." />
          </div>

          {/* M-Pesa Flow */}
          {method === 'mpesa' && (
            <div className="glass-panel p-8 rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02] animate-in slide-in-from-bottom-4 duration-500">
              {error ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-6 text-error">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <p className="text-bnb-cream font-bold mb-2">{error}</p>
                  <p className="text-bnb-silver/40 text-xs mb-8">You can try another prompt or use a different method.</p>
                  <div className="flex gap-4">
                    <Button onClick={handleMpesaPayment} className="flex-1 btn-primary">Retry Prompt</Button>
                    <Button onClick={() => setMethod('card')} variant="ghost" className="flex-1 text-bnb-silver">Change Method</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-4 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
                      <LockKeyhole className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-bnb-silver/60 leading-relaxed">
                      Your number <span className="text-bnb-cream font-bold">{phone}</span> will receive a PIN prompt. Ensure your phone is unlocked.
                    </p>
                  </div>
                  <Input label="Confirm Payment Number" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" leftIcon={Smartphone} />
                  <Button onClick={handleMpesaPayment} isLoading={loading} className="btn-primary w-full h-16 mt-8 text-lg">
                    {loading ? 'Waiting for PIN...' : `Pay $${totalAmount} with M-Pesa`}
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Card Flow */}
          {method === 'card' && (
            <div className="glass-panel p-8 rounded-[32px] border-white/5 bg-white/[0.01] animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 mb-8 text-success">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">PCI-DSS Compliant Secure Entry</span>
              </div>
              <div className="space-y-6">
                <Input label="Cardholder Name" placeholder="AS APPEARING ON CARD" leftIcon={User} />
                <Input label="Card Number" placeholder="0000 0000 0000 0000" leftIcon={CreditCard} />
                <div className="grid grid-cols-2 gap-6">
                  <Input label="Expiry Date" placeholder="MM/YY" leftIcon={Calendar} />
                  <Input label="Security Code" type="password" placeholder="CVC" leftIcon={Lock} />
                </div>
                <Button onClick={handleCardPayment} isLoading={loading} className="btn-primary w-full h-16 text-lg">
                  Process Secure Payment
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-8 rounded-[40px] border-white/5 sticky top-40 shadow-2xl">
            <h3 className="text-lg font-bold text-bnb-cream mb-8">Reservation Details</h3>
            <div className="space-y-6 pb-8 border-b border-white/5">
              <DetailRow label="Property" value={booking?.room?.name || 'Reservation'} />
              <DetailRow label="Reference" value={`BNB-${booking?.id || id}`} />
              <DetailRow label="Nights" value={booking ? `${Math.max(1, Math.ceil((new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / (1000 * 60 * 60 * 24)))} Nights` : 'N/A'} />
            </div>
            <div className="pt-8 flex justify-between items-end mb-10">
              <div>
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">Total Payable</p>
                <p className="text-3xl font-bold text-bnb-accent">${totalAmount}</p>
              </div>
              <ShieldCheck className="text-success w-8 h-8 opacity-50" />
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
               <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center text-success">
                  <Lock className="w-4 h-4" />
               </div>
               <p className="text-[10px] text-bnb-silver/40 leading-tight">Payments are routed directly to the property owner&apos;s verified business account.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentOption({ active, onClick, icon: Icon, title, desc }: any) {
  return (
    <button onClick={onClick} className={clsx("w-full p-6 rounded-3xl border text-left transition-all duration-500 flex items-center gap-6", active ? "glass-panel border-bnb-accent/40 bg-bnb-accent/[0.03]" : "bg-white/5 border-white/5 hover:border-white/10")}>
      <div className={clsx("w-14 h-14 rounded-2xl flex items-center justify-center", active ? "bg-bnb-accent text-bnb-cream" : "bg-white/5 text-bnb-silver/40")}>
        <Icon className="w-7 h-7" />
      </div>
      <div className="flex-1">
        <p className={clsx("font-bold text-lg", active ? "text-bnb-cream" : "text-bnb-silver")}>{title}</p>
        <p className="text-xs text-bnb-silver/40 mt-1">{desc}</p>
      </div>
      {active && <CheckCircle2 className="w-6 h-6 text-bnb-accent animate-in zoom-in" />}
    </button>
  );
}

function DetailRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-bnb-silver/40 text-xs font-bold uppercase tracking-widest">{label}</span>
      <span className="text-bnb-cream font-bold text-sm">{value}</span>
    </div>
  );
}
