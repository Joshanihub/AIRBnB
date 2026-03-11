'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

/**
 * /booking/flow is a legacy route. The real multi-step booking flow
 * is: /rooms/[id] → /checkout/[id] → /checkout/payment/[id] → /checkout/success
 *
 * This page redirects users to the correct flow. If a roomId is provided
 * in the query string it forwards directly to /checkout/[id], otherwise
 * it sends the user to /explore to pick a property first.
 */
function BookingFlowRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomId = searchParams?.get('roomId') || searchParams?.get('room_id');
  const checkIn = searchParams?.get('checkIn');
  const checkOut = searchParams?.get('checkOut');
  const guests = searchParams?.get('guests');

  useEffect(() => {
    if (roomId) {
      const params = new URLSearchParams();
      if (checkIn) params.set('checkIn', checkIn);
      if (checkOut) params.set('checkOut', checkOut);
      if (guests) params.set('guests', guests);
      router.replace(`/checkout/${roomId}${params.toString() ? '?' + params.toString() : ''}`);
    } else {
      router.replace('/explore');
    }
  }, [router, roomId, checkIn, checkOut, guests]);

  return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent mx-auto" />
        <p className="text-bnb-silver text-sm font-medium">Redirecting to secure checkout…</p>
      </div>
    </div>
  );
}

export default function BookingFlowPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    }>
      <BookingFlowRedirect />
    </Suspense>
  );
}
