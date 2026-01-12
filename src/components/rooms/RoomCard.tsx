import React from 'react';
import Link from 'next/link';
import { Room } from '@/types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface RoomCardProps {
  room: Room;
}

export const RoomCard = ({ room }: RoomCardProps) => {
  return (
    <div className="group border rounded-2xl overflow-hidden hover:shadow-lg transition">
      <div className="relative h-64 overflow-hidden">
        {room.images && room.images.length > 0 && (
          <img 
            src={room.images[0]} 
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
        )}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold shadow-sm">
          ${room.price_per_night} / night
        </div>
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-900">{room.name}</h3>
          <Badge variant={room.is_active ? 'success' : 'error'}>
            {room.is_active ? 'Available' : 'Booked'}
          </Badge>
        </div>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{room.description}</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {room.services?.slice(0, 3).map(service => (
            <span key={service.id} className="text-[10px] bg-gray-100 px-2 py-1 rounded uppercase font-bold text-gray-500 tracking-wider">
              {service.name}
            </span>
          )) || (
            <span className="text-[10px] text-gray-400 italic">No amenities listed</span>
          )}
        </div>
        <div className="flex gap-3">
          <Link href={`/rooms/${room.id}`} className="flex-1">
            <Button variant="secondary" className="w-full">View Details</Button>
          </Link>
          {room.is_active && (
            <Link href={`/checkout/${room.id}`} className="flex-1">
              <Button className="w-full">Book Now</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
