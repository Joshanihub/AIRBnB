'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { RoomCard } from '@/components/rooms/RoomCard';
import axios from 'axios';
import { Heart, Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SavedPage() {
  const { token, user } = useAuth();
  const [savedRooms, setSavedRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchSavedRooms();
    }
  }, [token]);

  const fetchSavedRooms = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/v1/rooms/saved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedRooms(res.data);
    } catch (error) {
      console.error('Error fetching saved rooms', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-32 px-6 flex justify-center">
        <div className="animate-pulse text-bnb-silver">Loading your favorites...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <Link href="/rooms" className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-bnb-cream" />
          </Link>
          <h1 className="text-4xl font-bold text-bnb-cream tracking-tighter">Saved Stays</h1>
        </div>

        {savedRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-bnb-silver/20" />
            </div>
            <h2 className="text-2xl font-bold text-bnb-cream mb-2">No saved stays yet</h2>
            <p className="text-bnb-silver/60 mb-8 max-w-sm">
              Tap the heart icon on any property to save it here for later.
            </p>
            <Link href="/rooms" className="btn-primary px-8 py-3 rounded-xl flex items-center gap-2">
              <Home className="w-4 h-4" /> Start Browsing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {savedRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
