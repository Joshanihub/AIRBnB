import { bookings } from '@/services/mockData';
import { Calendar, Tag, Clock } from 'lucide-react';

export default function MyBookingsPage() {
  const statusColors: Record<string, string> = {
    'Pending': 'bg-yellow-100 text-yellow-700',
    'Paid': 'bg-blue-100 text-blue-700',
    'Confirmed': 'bg-green-100 text-green-700',
    'Cancelled': 'bg-red-100 text-red-700',
  };

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold mb-8">My Bookings</h1>
      
      <div className="space-y-6">
        {bookings.map((booking) => (
          <div key={booking.id} className="border rounded-2xl p-6 bg-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-xl font-bold">{booking.roomName}</h2>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusColors[booking.status]}`}>
                  {booking.status}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{booking.checkIn} — {booking.checkOut}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold text-gray-900">${booking.totalPrice} Total</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>Booked on {booking.dateBooked}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="flex-1 md:flex-none border px-6 py-2 rounded-lg font-semibold hover:bg-gray-50 transition">
                View Receipt
              </button>
              {booking.status === 'Pending' && (
                <button className="flex-1 md:flex-none bg-primary text-white px-6 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition">
                  Pay Now
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
