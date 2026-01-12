'use client';

import { useState, useCallback } from 'react';
import { useAdminData } from '@/hooks/useAdminData';
import { adminApiService } from '@/services/admin/api';
import { RoomCard } from '@/components/rooms/RoomCard';
import { Calendar, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function RoomsPage() {
  // Use a stable reference for the fetch function to prevent unnecessary re-renders/flickering
  const fetchRooms = useCallback(() => adminApiService.getRooms(), []);
  const { data: rooms, isLoading } = useAdminData(fetchRooms);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  return (
    <div className="px-6 sm:px-10 lg:px-16 xl:px-20 max-w-[1600px] mx-auto w-full pt-40 pb-20">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-text-main tracking-tight mb-4">Available Rooms</h1>
        <p className="text-text-main/60 font-medium">Find the perfect space for your next stay.</p>
      </div>

      {/* Date Picker Section - Contained */}
      <div className="glass rounded-[32px] p-8 mb-16 grid md:grid-cols-3 gap-6 shadow-xl border-secondary/20">
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase text-secondary tracking-widest ml-1">Check In</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
            <input 
              type="date" 
              className="glass-input w-full pl-12"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase text-secondary tracking-widest ml-1">Check Out</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary" />
            <input 
              type="date" 
              className="glass-input w-full pl-12"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>
        <div className="flex items-end">
          <Button className="w-full h-[52px] rounded-xl text-lg gap-2">
            <Search className="w-5 h-5" /> Update Search
          </Button>
        </div>
      </div>

      {/* Rooms List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10 min-h-[400px]">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-[450px] rounded-[32px] bg-secondary/10 animate-pulse"></div>
          ))
        ) : (
          rooms?.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))
        )}
      </div>
    </div>
  );
}
