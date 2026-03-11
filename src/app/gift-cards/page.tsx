'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Gift, CreditCard, Mail, Check, Star } from 'lucide-react';

const AMOUNTS = [1000, 2500, 5000, 10000, 25000, 50000];

export default function GiftCardsPage() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(5000);
  const [customAmount, setCustomAmount] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [message, setMessage] = useState('');
  const [step, setStep] = useState<1 | 2>(1);

  const finalAmount = customAmount ? parseInt(customAmount) : selectedAmount;

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-20 px-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-bnb-accent/15 flex items-center justify-center mx-auto mb-4">
            <Gift className="w-8 h-8 text-bnb-accent" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-bnb-cream tracking-tighter mb-3">Gift Cards</h1>
          <p className="text-bnb-silver/60">
            Give the gift of a perfect stay. AIRBnb gift cards never expire.
          </p>
        </div>

        {step === 1 ? (
          <div className="space-y-6">
            {/* Amount selection */}
            <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6">
              <h2 className="font-bold text-bnb-cream mb-4">Choose an amount (KES)</h2>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {AMOUNTS.map(amount => (
                  <button
                    key={amount}
                    onClick={() => { setSelectedAmount(amount); setCustomAmount(''); }}
                    className={`py-3 rounded-xl font-semibold text-sm border-2 transition-all ${
                      selectedAmount === amount && !customAmount
                        ? 'border-bnb-accent bg-bnb-accent/10 text-bnb-accent'
                        : 'border-bnb-silver/15 text-bnb-silver hover:border-bnb-accent/50 hover:text-bnb-cream'
                    }`}
                  >
                    KSh {amount.toLocaleString()}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2">Or enter custom amount</label>
                <div className="flex items-center gap-2 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl px-4 py-3 focus-within:border-bnb-accent transition-colors">
                  <span className="text-bnb-silver/50 text-sm font-semibold">KSh</span>
                  <input
                    type="number"
                    min={500}
                    max={500000}
                    placeholder="Enter amount"
                    value={customAmount}
                    onChange={e => { setCustomAmount(e.target.value); setSelectedAmount(null); }}
                    className="flex-1 bg-transparent text-bnb-cream outline-none text-sm font-semibold placeholder:text-bnb-silver/30"
                  />
                </div>
              </div>
            </div>

            {/* Recipient details */}
            <div className="glass-panel border border-bnb-silver/10 rounded-2xl p-6 space-y-4">
              <h2 className="font-bold text-bnb-cream mb-2">Recipient details</h2>
              <div>
                <label className="block text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-1.5">Recipient name *</label>
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={recipientName}
                  onChange={e => setRecipientName(e.target.value)}
                  className="w-full px-4 py-3 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent transition-colors text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-1.5">Recipient email *</label>
                <input
                  type="email"
                  placeholder="jane@example.com"
                  value={recipientEmail}
                  onChange={e => setRecipientEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent transition-colors text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-1.5">Personal message (optional)</label>
                <textarea
                  rows={3}
                  placeholder="Add a personal note..."
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-bnb-silver/5 border border-bnb-silver/20 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent transition-colors text-sm resize-none"
                />
              </div>
            </div>

            {/* Summary & CTA */}
            {finalAmount && finalAmount > 0 && (
              <div className="glass-panel border border-bnb-accent/20 rounded-2xl p-5 flex items-center justify-between bg-bnb-accent/[0.02]">
                <div>
                  <p className="text-bnb-silver/60 text-sm">Gift card total</p>
                  <p className="text-2xl font-black text-bnb-cream">KSh {finalAmount.toLocaleString()}</p>
                </div>
                <button
                  onClick={() => {
                    if (!recipientEmail || !recipientName || !finalAmount) {
                      alert('Please fill in all required fields');
                      return;
                    }
                    setStep(2);
                  }}
                  className="px-6 py-3 bg-bnb-accent text-white rounded-xl font-semibold text-sm hover:bg-bnb-accent/90 transition-colors"
                >
                  Continue to payment
                </button>
              </div>
            )}

            <div className="flex items-start gap-3 p-4 bg-white/[0.02] rounded-xl border border-bnb-silver/10">
              <Star className="w-4 h-4 text-bnb-accent flex-shrink-0 mt-0.5" />
              <p className="text-bnb-silver/60 text-xs leading-relaxed">
                Gift cards never expire and can be used for stays, experiences, and services on AIRBnb. 
                The recipient will receive an email with a unique code they can apply at checkout.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-panel border border-green-500/20 bg-green-500/5 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-bnb-cream mb-2">Gift card order placed!</h2>
              <p className="text-bnb-silver/60 text-sm mb-1">
                A KSh {finalAmount?.toLocaleString()} gift card will be sent to
              </p>
              <p className="text-bnb-cream font-semibold">{recipientName} ({recipientEmail})</p>
              <p className="text-bnb-silver/40 text-xs mt-4">
                Delivery is usually instant. Check spam if not received within 5 minutes.
              </p>
              <button
                onClick={() => setStep(1)}
                className="mt-6 px-6 py-2 border border-bnb-silver/20 text-bnb-silver rounded-xl text-sm font-semibold hover:text-bnb-cream transition-colors"
              >
                Send another gift card
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
