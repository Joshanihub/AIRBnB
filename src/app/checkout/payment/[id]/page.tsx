'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CreditCard, 
  Smartphone, 
  ShieldCheck, 
  ChevronLeft, 
  CheckCircle2, 
  ArrowRight,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { clsx } from 'clsx';

export default function CheckoutPaymentPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Mock total based on booking ID
  const totalAmount = 750;

  const handlePayment = async () => {
    setLoading(true);
    // In a real app: call API POST /api/v1/payments/mpesa/stk
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      // Payout notification for admin would be triggered on backend here
    }, 2000);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bnb-dark px-6">
        <div className="glass-panel max-w-lg w-full p-12 text-center rounded-[40px] border-green-500/20 animate-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-green-400">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold text-bnb-cream tracking-tight mb-4">Payment Confirmed</h1>
          <p className="text-bnb-silver/60 leading-relaxed mb-10 text-lg">
            Your coastal retreat is now secured. Check your notifications for the check-in guide and physical address.
          </p>
          <Button 
            onClick={() => router.push('/my-bookings')}
            className="btn-primary w-full py-5 text-lg"
          >
            Go to Reservations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 bg-bnb-dark">
      <div className="max-w-4xl mx-auto grid lg:grid-cols-5 gap-12">
        
        {/* Payment Methods */}
        <div className="lg:col-span-3 space-y-8">
          <div>
            <button 
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors mb-6 text-xs font-bold uppercase tracking-widest"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Booking
            </button>
            <h1 className="text-4xl font-bold text-bnb-cream tracking-tight">Checkout</h1>
            <p className="text-bnb-silver/60 mt-2 font-medium">Select your preferred payment gateway.</p>
          </div>

          <div className="space-y-4">
            <TouchableOpacity 
              active={method === 'mpesa'} 
              onClick={() => setMethod('mpesa')}
              icon={Smartphone}
              title="M-Pesa Express"
              desc="Instant mobile money prompt to your Safaricom line."
            />
            <TouchableOpacity 
              active={method === 'card'} 
              onClick={() => setMethod('card')}
              icon={CreditCard}
              title="Credit or Debit Card"
              desc="Secure processing via Visa, Mastercard, or AMEX."
            />
          </div>

          {method === 'mpesa' && (
            <div className="glass-panel p-8 rounded-[32px] border-bnb-accent/10 bg-bnb-accent/[0.02] animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-start gap-4 mb-8">
                <div className="w-10 h-10 rounded-xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                  <Info className="w-5 h-5" />
                </div>
                <p className="text-sm text-bnb-silver/60 leading-relaxed">
                  A push request will be sent to the phone number associated with your account. Please have your M-Pesa PIN ready.
                </p>
              </div>
              <Button 
                onClick={handlePayment}
                isLoading={loading}
                className="btn-primary w-full h-16 text-lg"
              >
                Pay ${totalAmount} with M-Pesa
              </Button>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-8 rounded-[40px] border-white/5 sticky top-40 shadow-2xl">
            <h3 className="text-lg font-bold text-bnb-cream mb-8">Reservation Summary</h3>
            
            <div className="space-y-6 pb-8 border-b border-white/5">
              <div className="flex justify-between">
                <span className="text-bnb-silver/40 text-sm">Property Ref</span>
                <span className="text-bnb-cream font-bold text-sm">BNB-{params.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bnb-silver/40 text-sm">Total per night</span>
                <span className="text-bnb-cream font-bold text-sm">$250.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-bnb-silver/40 text-sm">Duration</span>
                <span className="text-bnb-cream font-bold text-sm">3 Nights</span>
              </div>
            </div>

            <div className="pt-8 flex justify-between items-end mb-10">
              <div>
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">Total Payable</p>
                <p className="text-3xl font-bold text-bnb-accent">${totalAmount}</p>
              </div>
              <div className="text-right">
                <ShieldCheck className="text-green-400 w-6 h-6 ml-auto mb-1" />
                <p className="text-[8px] text-green-400 font-bold uppercase">Secure SSL</p>
              </div>
            </div>

            <p className="text-[10px] text-bnb-silver/20 text-center leading-relaxed">
              By completing payment, you agree to our Terms of Service and Property House Rules.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

function TouchableOpacity({ active, onClick, icon: Icon, title, desc }: any) {
  return (
    <button 
      onClick={onClick}
      className={clsx(
        "w-full p-6 rounded-3xl border text-left transition-all duration-500 group flex items-center gap-6",
        active ? "glass-panel border-bnb-accent/40 bg-bnb-accent/[0.03]" : "bg-white/5 border-white/5 hover:border-white/10"
      )}
    >
      <div className={clsx(
        "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
        active ? "bg-bnb-accent text-bnb-cream shadow-2xl shadow-bnb-accent/40" : "bg-white/5 text-bnb-silver/40 group-hover:text-bnb-silver"
      )}>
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
