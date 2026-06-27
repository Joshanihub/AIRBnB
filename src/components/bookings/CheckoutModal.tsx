'use client';

import React, { useState } from 'react';
import { Modal, Button, PhoneInput, Spinner, showErrorToast, showSuccessToast } from '@/components/ui';
import { Smartphone } from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  bookingId?: string;
}

export function CheckoutModal({ isOpen, onClose, totalAmount, bookingId }: CheckoutModalProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'AWAITING_PIN' | 'SUCCESS' | 'ERROR'>('IDLE');

  const handlePayment = async () => {
    if (!phoneNumber || phoneNumber.length < 9) {
      showErrorToast('Please enter a valid Safaricom phone number.');
      return;
    }

    setIsProcessing(true);
    setStatus('AWAITING_PIN');

    try {
      // Step 1: Call Express backend to trigger M-Pesa STK Push
      // const res = await fetch('/api/v1/payments/mpesa/stk-push', { ... });
      
      // Step 2: Poll backend or wait for websocket event
      // For Phase 5 UI showcase, we simulate the STK push delay:
      
      setTimeout(() => {
        setStatus('SUCCESS');
        showSuccessToast('Payment received successfully!');
        setTimeout(() => onClose(), 2000); // Auto close after success
      }, 5000);

    } catch (error) {
      setStatus('ERROR');
      showErrorToast('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setStatus('IDLE');
    setPhoneNumber('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Complete your booking"
      description="Pay securely using M-Pesa."
    >
      <div className="space-y-6 mt-4">
        {/* Order Summary */}
        <div className="bg-surface-secondary p-4 rounded-xl border border-neutral-200 flex justify-between items-center">
          <span className="font-medium text-neutral-700">Total Amount</span>
          <span className="text-xl font-bold text-brand-primary">KES {totalAmount.toLocaleString()}</span>
        </div>

        {status === 'IDLE' || status === 'ERROR' ? (
          <div className="space-y-4">
            <div className="bg-green-50 text-green-800 p-4 rounded-xl border border-green-200 flex items-start gap-3">
              <Smartphone className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold mb-1">M-Pesa Express</p>
                <p>Enter your Safaricom number. You will receive a prompt on your phone to enter your M-Pesa PIN.</p>
              </div>
            </div>

            <PhoneInput 
              label="M-Pesa Mobile Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="712 345 678"
            />

            <Button 
              className="w-full h-12 text-lg" 
              variant="primary"
              onClick={handlePayment}
              disabled={isProcessing}
            >
              Pay KES {totalAmount.toLocaleString()}
            </Button>
          </div>
        ) : status === 'AWAITING_PIN' ? (
          <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
            <Spinner size="xl" className="mb-6 text-brand-primary" />
            <h3 className="text-lg font-bold text-neutral-900 mb-2">Check your phone</h3>
            <p className="text-sm text-neutral-500 max-w-xs">
              We've sent an M-Pesa prompt to <strong>+254 {phoneNumber}</strong>. Please enter your PIN to complete the payment.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center animate-scale-in">
            <div className="w-16 h-16 bg-success-light text-success rounded-full flex items-center justify-center mb-6">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-neutral-900 mb-2">Payment Successful!</h3>
            <p className="text-sm text-neutral-500">Your booking has been confirmed.</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
