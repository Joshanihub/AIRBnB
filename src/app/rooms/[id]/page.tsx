import { rooms } from '@/services/mockData';
import { Wifi, Dumbbell, Wind, Utensils, Flame, MapPin, Star } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default function RoomDetailsPage({ params }: { params: { id: string } }) {
  const room = rooms.find((r) => r.id === params.id);

  if (!room) {
    notFound();
  }

  const amenityIcons: Record<string, React.ReactNode> = {
    'WiFi': <Wifi className="w-5 h-5" />,
    'Gym': <Dumbbell className="w-5 h-5" />,
    'AC': <Wind className="w-5 h-5" />,
    'Bar': <Utensils className="w-5 h-5" />,
    'BBQ': <Flame className="w-5 h-5" />,
  };

  return (
    <div className="container py-12">
      <Link href="/rooms" className="text-sm font-semibold text-gray-500 hover:text-primary mb-6 inline-block">
        ← Back to all rooms
      </Link>
      
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden">
            <img src={room.images[0]} alt={room.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100"></div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100"></div>
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{room.name}</h1>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Prime Coastal Area</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary">${room.price}</div>
              <div className="text-sm text-gray-500">per night</div>
            </div>
          </div>

          <div className="border-y py-8 my-8">
            <h2 className="text-xl font-bold mb-4">About this room</h2>
            <p className="text-gray-600 leading-relaxed">
              {room.description} Experience ultimate relaxation in our {room.name}. 
              Carefully designed with modern aesthetics and your comfort in mind.
            </p>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-bold mb-6">What this place offers</h2>
            <div className="grid grid-cols-2 gap-y-4">
              {room.amenities.map((amenity) => (
                <div key={amenity} className="flex items-center gap-3 text-gray-700">
                  {amenityIcons[amenity]}
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-8 rounded-2xl border">
            <h2 className="text-xl font-bold mb-4">Availability Summary</h2>
            <p className="text-gray-600 mb-6">
              {room.isAvailable 
                ? 'This room is currently available for your selected dates.' 
                : 'This room is currently booked for the selected period.'}
            </p>
            {room.isAvailable && (
              <button className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-opacity-90 transition">
                Reserve Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
