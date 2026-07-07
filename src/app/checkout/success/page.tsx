'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Download,
  MessageCircle,
  Home,
  ChevronRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import api from '@/services/api';
import Link from 'next/link';

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isDownloading, setIsDownloading] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const bookingIdParam = searchParams?.get('bookingId');

  useEffect(() => {
    const loadBooking = async () => {
      if (!bookingIdParam) {
        router.push('/my-bookings');
        return;
      }
      setIsLoading(true);
      try {
        const res = await api.get(`/bookings/${bookingIdParam}`);
        setBooking(res.data?.data || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadBooking();
  }, [bookingIdParam, router]);

  const handleDownloadInvoice = async () => {
    setIsDownloading(true);
    try {
      const paymentId = booking?.payment?.id;
      if (!paymentId) {
        alert('Invoice not available yet.');
        return;
      }
      // Note: In real setup this returns a binary Blob or PDF url
      const res = await api.get(`/payments/${paymentId}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download invoice.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-40 pb-20 px-6 flex items-center justify-center text-bnb-silver animate-pulse">
        Loading booking details...
      </div>
    );
  }

  if (!booking) return null;

  return (
    <div className="min-h-screen bg-bnb-dark pt-40 pb-20 px-6 flex items-center justify-center">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-10 animate-in zoom-in duration-700">
          <div className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-success/20">
            <CheckCircle2 className="text-success w-12 h-12" />
          </div>
          <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter mb-4">Stay Confirmed!</h1>
          <p className="text-bnb-silver/60 text-lg">We&apos;ve sent your confirmation details to your email.</p>
        </div>

        <div className="glass-panel rounded-[40px] border-white/5 overflow-hidden shadow-2xl mb-10 text-left animate-in slide-in-from-bottom-8 duration-700 delay-200">
          <div className="p-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Booking ID</p>
              <p className="text-lg font-bold text-bnb-cream font-mono">BNB-{booking.id}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Payment Status</p>
              <div className="flex items-center gap-2 text-success font-bold">
                <ShieldCheck size={14} />
                <span>Paid</span>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            <div className="flex gap-6 items-center">
              <div className="w-24 h-24 rounded-3xl overflow-hidden glass-panel border-white/10 shrink-0">
                <Image 
                  src={booking.room?.images?.[0]?.image_url || booking.room?.images?.[0]} 
                  alt={booking.room?.name}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-bnb-cream">{booking.room?.name}</h3>
                <div className="flex items-center gap-2 text-bnb-silver/40 text-sm">
                  <MapPin size={14} className="text-bnb-accent" />
                  {booking.room?.address || 'Coastal Region'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 py-8 border-y border-white/5">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">Check In</p>
                <p className="text-lg font-bold text-bnb-cream">{new Date(booking.check_in).toLocaleDateString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">Check Out</p>
                <p className="text-lg font-bold text-bnb-cream">{new Date(booking.check_out).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-silver">
                  <CreditCard size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Total Paid</p>
                  <p className="text-xl font-bold text-bnb-accent">${booking.total_amount}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                className="btn-glass h-12 gap-2 text-[10px] font-bold uppercase tracking-widest"
                onClick={handleDownloadInvoice}
                isLoading={isDownloading}
              >
                <Download size={14} /> Invoice
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/my-bookings" className="flex-1 max-w-[200px]">
            <Button className="btn-primary w-full h-14 gap-2">
              View Booking <ChevronRight size={18} />
            </Button>
          </Link>
          <Button variant="ghost" className="btn-glass h-14 flex-1 max-w-[200px] gap-2 border-white/5 text-bnb-silver">
            <MessageCircle size={18} /> Contact Host
          </Button>
        </div>

        <Link href="/rooms" className="inline-block mt-10 text-xs font-bold text-bnb-silver/40 uppercase tracking-[0.3em] hover:text-bnb-accent transition-colors">
          Return to Discovery
        </Link>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark pt-40 pb-20 px-6 flex items-center justify-center text-bnb-silver animate-pulse">
        Loading booking details...
      </div>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}
