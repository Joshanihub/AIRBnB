'use client';

import React from 'react';
import { rooms } from '@/services/mockData';
import { notFound } from 'next/navigation';
import { CreditCard, ShieldCheck, Smartphone } from 'lucide-react';

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  // Convert id to number since room.id is a number in mockData and types
  const roomId = parseInt(id);
  const room = rooms.find((r) => r.id === roomId);

  if (!room) {
    notFound();
  }

  // Fallback image if images is undefined or empty
  const displayImage = room.images && room.images.length > 0
    ? room.images[0]
    : 'https://images.unsplash.com/photo-1590490360182-c33d57733427';

  // Use price_per_night as defined in the Room interface
  const price = room.price_per_night;

  return (
    <div className="container py-24 md:py-32">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-bnb-cream tracking-tighter">Confirm and Pay</h1>
        
        <div className="grid md:grid-cols-2 gap-12">
          {/* Left Column: Payment Methods */}
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold mb-4 text-bnb-silver">Select Payment Method</h2>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 border-2 border-bnb-accent rounded-xl cursor-pointer bg-bnb-accent/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
                    <div>
                      <div className="font-bold text-bnb-cream">M-Pesa</div>
                      <div className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Mobile Money Transfer</div>
                    </div>
                  </div>
                  <input type="radio" name="payment" defaultChecked className="w-5 h-5 accent-bnb-accent" />
                </label>
                
                <label className="flex items-center justify-between p-4 border border-white/10 rounded-xl cursor-pointer hover:border-bnb-accent/30 transition-all bg-white/5">
                  <div className="flex items-center gap-4">
                    <CreditCard className="w-10 h-10 text-bnb-silver/40" />
                    <div>
                      <div className="font-bold text-bnb-cream">Credit or Debit Card</div>
                      <div className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest">Visa, Mastercard, etc.</div>
                    </div>
                  </div>
                  <input type="radio" name="payment" className="w-5 h-5 accent-bnb-accent" />
                </label>
              </div>
            </section>

            <section className="bg-white/5 p-6 rounded-2xl border border-dashed border-white/10">
              <div className="flex items-center gap-3 mb-4 text-green-400 font-semibold">
                <Smartphone className="w-5 h-5" />
                <h3 className="text-sm">M-Pesa Payment Instructions</h3>
              </div>
              <ol className="text-xs text-bnb-silver/60 space-y-2 list-decimal ml-4">
                <li>Click the "Pay with M-Pesa" button below.</li>
                <li>Enter your M-Pesa phone number.</li>
                <li>You will receive an STK push on your phone.</li>
                <li>Enter your PIN to complete the transaction.</li>
              </ol>
            </section>

            <button className="btn-primary w-full py-5 text-lg shadow-lg shadow-bnb-accent/20">
              Pay with M-Pesa
            </button>

            <p className="text-[10px] text-bnb-silver/30 text-center flex items-center justify-center gap-2 font-bold uppercase tracking-widest">
              <ShieldCheck className="w-3 h-3 text-green-400" /> Secure payment powered by AIRBnb
            </p>
          </div>

          {/* Right Column: Order Summary */}
          <div className="glass-panel rounded-3xl p-8 sticky top-32 h-fit border-white/10 shadow-2xl">
            <h2 className="text-xl font-bold mb-6 text-bnb-cream tracking-tight">Booking Summary</h2>
            <div className="flex gap-4 mb-6">
              <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border border-white/5">
                <img src={displayImage} alt={room.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-bold text-bnb-cream">{room.name}</h3>
                <p className="text-xs text-bnb-silver/60 line-clamp-2 mt-1">{room.description}</p>
              </div>
            </div>

            <div className="space-y-4 py-6 border-y border-white/5 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-bnb-silver/60">${price} x 5 nights</span>
                <span className="text-sm font-bold text-bnb-cream">${price * 5}</span>
              </div>
              <div className="flex justify-between items-center text-bnb-silver/60">
                <span className="text-sm">Cleaning fee</span>
                <span className="text-sm font-bold">$20</span>
              </div>
              <div className="flex justify-between items-center text-bnb-silver/60">
                <span className="text-sm">Service fee</span>
                <span className="text-sm font-bold">$15</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xl font-bold text-bnb-cream">
              <span>Total (USD)</span>
              <span className="text-bnb-accent font-black tracking-tighter">${price * 5 + 35}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
