import React from 'react';
import { Calendar, Tag, Clock } from 'lucide-react';
import { Booking } from '@/types';
import { Button } from '../ui/Button';

interface BookingCardProps {
  booking: Booking;
  onPay?: (id: string) => void;
}

export const BookingCard = ({ booking, onPay }: BookingCardProps) => {
  const statusColors: Record<string, string> = {
    'Pending': 'bg-yellow-100 text-yellow-700',
    'Paid': 'bg-blue-100 text-blue-700',
    'Confirmed': 'bg-green-100 text-green-700',
    'Cancelled': 'bg-red-100 text-red-700',
  };

  return (
    <div className="border rounded-2xl p-6 bg-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm hover:shadow-md transition">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <h2 className="text-xl font-bold">{booking.room_name}</h2>
          <span className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${statusColors[booking.status]}`}>
            {booking.status}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>{booking.check_in} — {booking.check_out}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-gray-400" />
            <span className="font-semibold text-gray-900">${booking.total_amount} Total</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span>Booked {new Date(booking.created_at || '').toLocaleDateString()}</span>
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" size="sm">
          Details
        </Button>
        {booking.status === 'pending' && onPay && (
          <Button size="sm" onClick={() => onPay(booking.id.toString())}>
            Pay Now
          </Button>
        )}
      </div>
    </div>
  );
};
