'use client';

import { rooms } from '@/services/mockData';
import { notFound } from 'next/navigation';
import { CreditCard, ShieldCheck, Smartphone } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage({ params }: { params: { id: string } }) {
  const room = rooms.find((r) => r.id === params.id);

  if (!room) {
    notFound();
  }

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Confirm and Pay</h1>
        
        <div className="grid md:grid-cols-2 gap-12">
          {/* Left Column: Payment Methods */}
          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-bold mb-4">Select Payment Method</h2>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 border-2 border-primary rounded-xl cursor-pointer bg-primary/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
                    <div>
                      <div className="font-bold text-gray-900">M-Pesa</div>
                      <div className="text-xs text-gray-500">Mobile Money Transfer</div>
                    </div>
                  </div>
                  <input type="radio" name="payment" defaultChecked className="w-5 h-5 accent-primary" />
                </label>
                
                <label className="flex items-center justify-between p-4 border rounded-xl cursor-pointer hover:border-gray-300">
                  <div className="flex items-center gap-4">
                    <CreditCard className="w-10 h-10 text-gray-400" />
                    <div>
                      <div className="font-bold text-gray-900">Credit or Debit Card</div>
                      <div className="text-xs text-gray-500">Visa, Mastercard, etc.</div>
                    </div>
                  </div>
                  <input type="radio" name="payment" className="w-5 h-5 accent-primary" />
                </label>
              </div>
            </section>

            <section className="bg-gray-50 p-6 rounded-2xl border border-dashed border-gray-300">
              <div className="flex items-center gap-3 mb-4 text-green-700 font-semibold">
                <Smartphone className="w-5 h-5" />
                <h3>M-Pesa Payment Instructions</h3>
              </div>
              <ol className="text-sm text-gray-600 space-y-2 list-decimal ml-4">
                <li>Click the "Pay with M-Pesa" button below.</li>
                <li>Enter your M-Pesa phone number.</li>
                <li>You will receive an STK push on your phone.</li>
                <li>Enter your PIN to complete the transaction.</li>
              </ol>
            </section>

            <button className="w-full bg-green-600 text-white font-bold py-4 rounded-xl hover:bg-green-700 transition flex items-center justify-center gap-2">
              Pay with M-Pesa
            </button>

            <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Secure payment powered by AIRBnb
            </p>
          </div>

          {/* Right Column: Order Summary */}
          <div className="border rounded-2xl p-6 bg-white shadow-sm sticky top-24 h-fit">
            <h2 className="text-xl font-bold mb-6">Booking Summary</h2>
            <div className="flex gap-4 mb-6">
              <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{room.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{room.description}</p>
              </div>
            </div>

            <div className="space-y-3 py-6 border-y border-gray-100 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">${room.price} x 5 nights</span>
                <span className="font-medium">${room.price * 5}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Cleaning fee</span>
                <span>$20</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Service fee</span>
                <span>$15</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total (USD)</span>
              <span>${room.price * 5 + 35}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
