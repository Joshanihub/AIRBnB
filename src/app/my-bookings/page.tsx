'use client';

import React, { useState, useCallback } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { Calendar, Tag, Clock, ChevronRight, Receipt, Zap, MapPin, X, Info, ShieldCheck, CreditCard, Home, Navigation, Minus, Download } from 'lucide-react';
import { Badge } from '@/components/admin/Badge';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';

export default function MyBookingsPage() {
  const router = useRouter();
  const { data: bookings, isLoading } = useAdminData(adminApiService.getBookings);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const closeDetails = () => setSelectedBooking(null);

  const handleDownloadInvoice = (booking: any) => {
    const invoiceContent = `
      -------------------------------------------
      AIRBnb COASTAL RETREATS - INVOICE
      -------------------------------------------
      Reference: BNB-${booking.id}
      Date: ${new Date().toLocaleDateString()}
      
      PROPERTY DETAILS
      Name: ${booking.room_name}
      Check-In: ${booking.check_in}
      Check-Out: ${booking.check_out}
      
      BILLING SUMMARY
      Total Amount: $${booking.total_amount}.00
      Status: ${booking.status.toUpperCase()}
      Payment Method: Secure Digital Gateway
      
      -------------------------------------------
      Thank you for choosing luxury.
      -------------------------------------------
    `;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Invoice_BNB_${booking.id}.txt`;
    link.click();
  };

  return (
    <div className="min-h-screen pt-40 pb-20 px-6 sm:px-10 lg:px-16 bg-bnb-dark">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-bnb-cream tracking-tighter">My Reservations</h1>
            <p className="text-bnb-silver/60 font-medium mt-2">Manage your upcoming stays and billing history.</p>
          </div>
          <div className="flex gap-4">
             <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4 border-white/5">
                <div>
                  <p className="text-[10px] uppercase font-bold text-bnb-silver/40 tracking-widest">Active Bookings</p>
                  <p className="text-xl font-bold text-bnb-cream">{bookings?.length || 0}</p>
                </div>
                <div className="w-10 h-10 bg-bnb-accent/10 rounded-xl flex items-center justify-center text-bnb-accent">
                  <Zap className="w-5 h-5" />
                </div>
             </div>
          </div>
        </div>
        
        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-40 glass-panel rounded-[32px] animate-pulse" />
            ))}
          </div>
        ) : !bookings || bookings.length === 0 ? (
          <div className="glass-panel p-20 text-center rounded-[40px] border-white/5">
            <p className="text-bnb-silver/40 font-bold uppercase tracking-widest mb-6">No reservations found yet</p>
            <Link href="/rooms">
              <Button className="btn-primary px-10 h-14">Discover Coastal Stays</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div 
                key={booking.id} 
                className="glass-panel p-8 rounded-[40px] border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-8 hover:bg-white/[0.03] transition-all group shadow-xl"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-2xl font-bold text-bnb-cream tracking-tight group-hover:text-bnb-accent transition-colors">{booking.room_name}</h2>
                    <Badge variant={
                      booking.status === 'confirmed' ? 'success' : 
                      booking.status === 'pending' ? 'warning' : 
                      booking.status === 'paid' ? 'info' : 'neutral'
                    }>
                      {booking.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-accent/60">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Duration</p>
                        <p className="text-sm font-bold text-bnb-cream">{booking.check_in} — {booking.check_out}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-accent/60">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Total Cost</p>
                        <p className="text-sm font-bold text-bnb-cream">${booking.total_amount?.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-accent/60">
                        <Home className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Property ID</p>
                        <p className="text-sm font-bold text-bnb-cream">BNB-{booking.room_id || booking.id}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 shrink-0">
                  <Button 
                    variant="ghost" 
                    className="btn-glass h-14 px-8 text-xs border-white/5"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    View Details
                  </Button>
                  {booking.status === 'pending' && (
                    <Button 
                      onClick={() => router.push(`/checkout/payment/${booking.id}`)}
                      className="btn-primary h-14 px-10 text-xs shadow-2xl shadow-bnb-accent/20 border-none"
                    >
                      Complete Payment
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="glass-panel w-full max-w-2xl rounded-[40px] border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Reservation Details</h2>
                <p className="text-xs font-bold text-bnb-accent uppercase tracking-[0.2em] mt-1">Confirmed Placement</p>
              </div>
              <button onClick={closeDetails} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-bnb-silver hover:text-bnb-cream transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
              {/* Property Preview */}
              <div className="flex gap-6 items-center">
                <div className="w-32 h-24 rounded-3xl overflow-hidden glass-panel border-white/10 shrink-0">
                  <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-bnb-cream">{selectedBooking.room_name}</h3>
                  <div className="flex items-center gap-2 text-bnb-silver/40 text-xs mt-1">
                    <MapPin className="w-3.5 h-3.5 text-bnb-accent" />
                    Coastal Region, Mombasa
                  </div>
                </div>
              </div>

              {/* Grid Details */}
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">Check-In</p>
                  <p className="text-lg font-bold text-bnb-cream">{selectedBooking.check_in}</p>
                  <p className="text-[10px] text-bnb-silver/40 font-medium">After 2:00 PM</p>
                </div>
                <div className="space-y-1.5 text-right">
                  <p className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">Check-Out</p>
                  <p className="text-lg font-bold text-bnb-cream">{selectedBooking.check_out}</p>
                  <p className="text-[10px] text-bnb-silver/40 font-medium">Before 11:00 AM</p>
                </div>
              </div>

              {/* Billing Section */}
              <div className="p-8 rounded-[32px] bg-white/5 border border-white/5 space-y-6">
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-bnb-silver/60">Stay Subtotal</span>
                  <span className="text-bnb-cream">${selectedBooking.total_amount}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-bnb-silver/60">Service Fee</span>
                  <span className="text-bnb-cream">$0.00</span>
                </div>
                <div className="pt-6 border-t border-white/5 flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">Total Paid</p>
                    <p className="text-3xl font-bold text-bnb-accent">${selectedBooking.total_amount}</p>
                  </div>
                  <div className="flex items-center gap-2 text-green-400 bg-green-500/10 px-3 py-1 rounded-lg border border-green-500/20 text-[10px] font-bold uppercase">
                    <ShieldCheck className="w-3 h-3" /> Transaction Secure
                  </div>
                </div>
              </div>

              {/* House Rules */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-bnb-cream flex items-center gap-2">
                  <Info className="w-4 h-4 text-bnb-accent" /> Essential Information
                </h4>
                <p className="text-xs text-bnb-silver/60 leading-relaxed">
                  Please have your digital ID ready at check-in. Our coastal properties maintain a strict no-smoking policy indoors. Contact host 24h prior for airport shuttle arrangements.
                </p>
              </div>
            </div>

            <div className="p-8 border-t border-white/5 bg-white/[0.02] flex gap-4 shrink-0">
              <Button 
                variant="ghost" 
                className="flex-1 btn-glass h-14 border-white/5 text-bnb-silver gap-2"
                onClick={() => handleDownloadInvoice(selectedBooking)}
              >
                <Download className="w-4 h-4" /> Invoice
              </Button>
              <Button
                onClick={() => {
                  setIsNavigating(true);
                  closeDetails();
                }}
                className="flex-1 btn-primary h-14"
              >
                Start Navigation
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Live Navigation Overlay */}
      {isNavigating && (
        <div className={clsx(
          "fixed bottom-10 right-10 z-[300] transition-all duration-500",
          isMinimized ? "w-64 h-40" : "w-[450px] h-[600px]"
        )}>
          <div className="glass-panel w-full h-full rounded-[40px] border-bnb-accent/30 overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 border-b border-white/5 bg-bnb-accent/10 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-bnb-accent animate-pulse" />
                <span className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">Active Navigation</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1 hover:bg-white/10 rounded-lg">
                  <Minus className="w-4 h-4 text-bnb-silver" />
                </button>
                <button onClick={() => setIsNavigating(false)} className="p-1 hover:bg-red-500/20 rounded-lg">
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-bnb-dark relative">
              {/* Real Google Maps Embed with Directions */}
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
                loading="lazy"
                src={`https://www.google.com/maps/embed/v1/directions?key=AIzaSyAfHnLqyRS-UagJeqUhUbx-Ei5PBNwE9fw&origin=current+location&destination=${selectedBooking?.address || 'Mombasa, Kenya'}`}
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
