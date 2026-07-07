'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { createClient } from '@/lib/supabase/client';
import { Calendar, MapPin, Star, Clock, ChevronRight, Award, ShieldCheck, Zap, Heart, MessageSquare, Flag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { FavoriteButton } from '@/components/FavoriteButton';
import { clsx } from 'clsx';
import { useState } from 'react';
import { RecommendedForYou } from '@/components/intelligence/RecommendedForYou';

type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';

interface BookingRoom {
  id: string;
  title: string;
  location: string;
  images: { url: string; is_primary: boolean }[];
}

interface Booking {
  id: string;
  room_id: string;
  guest_id: string;
  check_in: string;
  check_out: string;
  status: BookingStatus;
  total_price: number;
  guests: number;
  created_at: string;
  room: BookingRoom;
}

// Supabase returns join relations as arrays — normalize on receipt
interface RawBookingRow {
  id: string;
  room_id: string;
  guest_id: string;
  check_in: string;
  check_out: string;
  status: string;
  total_price: number;
  guests: number;
  created_at: string;
  room: BookingRoom | BookingRoom[] | null;
}

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { favorites, loading: favoritesLoading } = useFavorites();
  const [activeTab, setActiveTab] = useState<'bookings' | 'favorites'>('bookings');

  const supabase = createClient();

  const { data: bookings = [], isLoading, error, refetch } = useQuery<Booking[]>({
    queryKey: ['my-bookings', user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id, room_id, guest_id, check_in, check_out, status, total_price, guests, created_at,
          room:rooms!room_id(
            id, title, location,
            images:room_images(url, is_primary)
          )
        `)
        .eq('guest_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Supabase may return join relations as arrays — flatten to single object
      return ((data ?? []) as unknown as RawBookingRow[]).map(row => ({
        ...row,
        status: row.status as BookingStatus,
        room: Array.isArray(row.room) ? row.room[0] : row.room,
      })) as Booking[];
    },
  });

  if (!user) {
    return (
      <div className="pt-40 text-center">
        <h2 className="text-2xl font-bold text-bnb-cream mb-4">Authentication Required</h2>
        <p className="text-bnb-silver/60 mb-8">Please log in to view your bookings.</p>
        <Button onClick={() => window.location.href = '/login'} className="bg-bnb-accent text-white">
          Sign In
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-panel p-8 rounded-[40px] border-white/5 animate-pulse">
              <div className="grid lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 aspect-video lg:aspect-square rounded-3xl bg-white/10" />
                <div className="lg:col-span-2 space-y-4">
                  <div className="h-4 bg-white/10 rounded w-1/3" />
                  <div className="h-8 bg-white/10 rounded w-2/3" />
                  <div className="h-4 bg-white/10 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-40 text-center">
        <h2 className="text-2xl font-bold text-bnb-cream mb-4">Could Not Load Bookings</h2>
        <p className="text-bnb-silver/60 mb-8">Something went wrong fetching your bookings.</p>
        <Button onClick={() => refetch()} className="bg-bnb-accent text-white mr-4">Try Again</Button>
        <Button onClick={() => window.location.href = '/login'} className="bg-bnb-silver text-bnb-dark">Sign In Again</Button>
      </div>
    );
  }

  const primaryImage = (room: BookingRoom) => room?.images?.find(i => i.is_primary)?.url || room?.images?.[0]?.url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop';

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
        <div>
          <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">Your Stays</h1>
          <p className="text-bnb-silver/40 text-sm mt-2 font-medium uppercase tracking-widest">Kenyan Hospitality Portfolio</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white/5">
        <button
          onClick={() => setActiveTab('bookings')}
          className={clsx(
            'px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 -mb-[2px]',
            activeTab === 'bookings'
              ? 'text-bnb-accent border-bnb-accent'
              : 'text-bnb-silver/40 border-transparent hover:text-bnb-silver/60',
          )}
        >
          Your Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={clsx(
            'px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 -mb-[2px]',
            activeTab === 'favorites'
              ? 'text-bnb-accent border-bnb-accent'
              : 'text-bnb-silver/40 border-transparent hover:text-bnb-silver/60',
          )}
        >
          Favorites ({favorites.length})
        </button>
      </div>

      {/* Content */}
      <div className="space-y-8">
        {activeTab === 'bookings' ? (
          bookings.length > 0 ? (
            bookings.map((booking) => (
              <div key={booking.id} className="glass-panel p-8 rounded-[40px] border-white/5 group hover:bg-white/[0.02] transition-all">
                <div className="grid lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-1 aspect-video lg:aspect-square rounded-3xl overflow-hidden relative">
                    <Image
                      src={primaryImage(booking.room)}
                      alt={booking.room?.title || 'Property image'}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 1024px) 100vw, 25vw"
                    />
                  </div>

                  <div className="lg:col-span-2 flex flex-col justify-center space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={clsx('px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest',
                        booking.status?.toLowerCase() === 'confirmed' ? 'bg-success/10 text-success' : 'bg-bnb-accent/10 text-bnb-accent')}>
                        {booking.status}
                      </span>
                      <span className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">#{booking.id.slice(0, 8)}</span>
                    </div>
                    <h3 className="text-3xl font-bold text-bnb-cream">{booking.room?.title}</h3>
                    <div className="flex flex-wrap gap-6 text-bnb-silver/60">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-bnb-accent" />
                        <span className="text-sm font-medium">
                          {new Date(booking.check_in).toLocaleDateString()} — {new Date(booking.check_out).toLocaleDateString()}
                        </span>
                      </div>
                      {booking.room?.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-bnb-accent" />
                          <span className="text-sm font-medium">{booking.room.location}</span>
                        </div>
                      )}
                    </div>

                    {booking.status?.toLowerCase() === 'confirmed' && (
                      <div className="pt-4">
                        <Link href={`/my-bookings/${booking.id}`}>
                          <button className="flex items-center gap-2 text-xs font-bold text-bnb-accent uppercase tracking-widest group/link">
                            <Zap size={14} className="fill-bnb-accent" />
                            View Booking Details
                            <ChevronRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                          </button>
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-1 flex flex-col justify-center items-end space-y-3 border-l border-white/5 pl-8">
                    <div className="text-right mb-2">
                      <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest mb-1">Total Paid</p>
                      <p className="text-3xl font-black text-bnb-cream">
                        KES {(booking.total_price || 0).toLocaleString()}
                      </p>
                    </div>
                    <Link href={`/rooms/${booking.room_id}`} className="w-full">
                      <Button variant="ghost" className="w-full border-white/10 text-xs font-bold uppercase tracking-widest">View Property</Button>
                    </Link>
                    <Link href={`/messaging?booking=${booking.id}`} className="w-full">
                      <Button variant="ghost" className="w-full border-white/10 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                        <MessageSquare size={12} />
                        Message Host
                      </Button>
                    </Link>
                    {(booking.status?.toLowerCase() === 'checked_out' || booking.status?.toLowerCase() === 'completed') && (
                      <Link href={`/reviews/submit?booking=${booking.id}`} className="w-full">
                        <Button className="w-full bg-bnb-accent text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-bnb-accent/90">
                          <Star size={12} />
                          Write Review
                        </Button>
                      </Link>
                    )}
                    {(booking.status?.toLowerCase() === 'cancelled') && (
                      <Link href={`/disputes/new?booking=${booking.id}`} className="w-full">
                        <Button variant="ghost" className="w-full border-error/20 text-error/60 hover:text-error text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                          <Flag size={12} />
                          Dispute
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-32 glass-panel rounded-[40px] border-dashed border-white/10">
              <Clock className="w-16 h-16 text-bnb-silver/20 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-bnb-cream">No journeys planned yet</h3>
              <p className="text-bnb-silver/40 mt-2 mb-8">Start your Kenyan adventure today.</p>
              <Link href="/explore">
                <Button className="btn-primary px-12">Browse Stays</Button>
              </Link>
            </div>
          )
        ) : (
          // Favorites Section
          favoritesLoading ? (
            <div className="text-center py-16 text-bnb-silver/60">Loading favorites...</div>
          ) : favorites.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {favorites.map((favorite) => (
                <div key={`${favorite.type}-${favorite.id}`} className="glass-panel rounded-[32px] border-white/5 overflow-hidden group hover:bg-white/[0.02] transition-all">
                  <div className="aspect-video overflow-hidden relative">
                    <Image
                      src={favorite.image || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop'}
                      alt={favorite.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest bg-bnb-accent/10 text-bnb-accent">
                            {favorite.type}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-bnb-cream line-clamp-2">{favorite.name}</h3>
                        {favorite.location && (
                          <p className="text-sm text-bnb-silver/60 mt-1">{favorite.location}</p>
                        )}
                      </div>
                      <FavoriteButton
                        itemId={favorite.id}
                        itemType={favorite.type}
                        itemName={favorite.name}
                        itemImage={favorite.image}
                        location={favorite.location}
                        rating={favorite.rating}
                        reviews={favorite.reviews}
                        price={favorite.price}
                        size="sm"
                      />
                    </div>
                    {favorite.rating && (
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-bnb-accent fill-bnb-accent" />
                        <span className="text-sm font-bold text-bnb-cream">{favorite.rating.toFixed(1)}</span>
                        {favorite.reviews && (
                          <span className="text-xs text-bnb-silver/40">({favorite.reviews} reviews)</span>
                        )}
                      </div>
                    )}
                    {favorite.price && (
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-bnb-cream">KES {favorite.price.toLocaleString()}</span>
                        <Link href={`/${favorite.type}s/${favorite.id}`}>
                          <Button variant="ghost" className="text-xs font-bold uppercase tracking-widest">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-32 glass-panel rounded-[40px] border-dashed border-white/10">
              <Heart className="w-16 h-16 text-bnb-silver/20 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-bnb-cream">No favorites yet</h3>
              <p className="text-bnb-silver/40 mt-2 mb-8">Save your favorite places by clicking the heart icon.</p>
              <Link href="/explore">
                <Button className="btn-primary px-12">Explore</Button>
              </Link>
            </div>
          )
        )}
      </div>

      {/* AI Personalised Recommendations */}
      <div className="mt-20 pt-16 border-t border-white/5">
        <RecommendedForYou limit={4} />
      </div>
    </div>
  );
}
