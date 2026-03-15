'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/hooks/useUnifiedAuth';
import { useFavorites } from '@/hooks/useFavorites';
import api from '@/services/api';
import { Booking, User } from '@/types';
import { Calendar, MapPin, Star, Clock, ChevronRight, Award, ShieldCheck, Zap, Heart, MessageSquare, Flag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { FavoriteButton } from '@/components/FavoriteButton';
import { clsx } from 'clsx';

export default function MyBookingsPage() {
  const { user, token } = useAuth();
  const { favorites, loading: favoritesLoading } = useFavorites();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loyaltyData, setLoyaltyData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'bookings' | 'favorites'>('bookings');

  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      
      try {
        console.log('Fetching bookings for user:', user.id, 'with token:', token ? 'present' : 'missing');
        const [bookingsRes, userRes] = await Promise.all([
          api.get('/bookings'),
          api.get('/auth/me')
        ]);
        console.log('Bookings response:', bookingsRes.data);
        console.log('User response:', userRes.data);
        setBookings(bookingsRes.data);
        // API returns { user: {...} } or flat object
        const u = userRes.data?.user || userRes.data;
        setLoyaltyData({
            points: u.loyalty_points || 0,
            trustScore: u.trust_score || 0
        });
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch bookings', err);
        setError(err.response?.data?.message || 'Failed to fetch bookings');
        // If authentication error, redirect to login
        if (err.response?.status === 401) {
          window.location.href = '/login?redirect=/my-bookings';
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, token]);

  if (loading) return <div className="pt-40 text-center text-bnb-cream">Loading your journey...</div>;

  if (error) {
    return (
      <div className="pt-40 text-center">
        <h2 className="text-2xl font-bold text-bnb-cream mb-4">Error Loading Bookings</h2>
        <p className="text-bnb-silver/60 mb-8">{error}</p>
        <Button onClick={() => window.location.reload()} className="bg-bnb-accent text-white mr-4">
          Try Again
        </Button>
        <Button onClick={() => window.location.href = '/login'} className="bg-bnb-silver text-bnb-dark">
          Sign In
        </Button>
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
        <div>
          <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">Your Stays</h1>
          <p className="text-bnb-silver/40 text-sm mt-2 font-medium uppercase tracking-widest">Global Hospitality Portfolio</p>
        </div>

        {/* 1️⃣ TRUST & 6️⃣ POST-STAY INTELLIGENCE (Loyalty) */}
        <div className="flex gap-4">
            <div className="glass-panel p-6 rounded-3xl border-bnb-accent/20 bg-bnb-accent/[0.02] flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent">
                    <Award size={24} />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Loyalty Points</p>
                    <p className="text-2xl font-black text-bnb-cream">{loyaltyData?.points || 0}</p>
                </div>
            </div>
            <div className="glass-panel p-6 rounded-3xl border-white/5 bg-white/[0.02] flex items-center gap-6">
                <div className="w-12 h-12 rounded-2xl bg-green-400/10 flex items-center justify-center text-green-400">
                    <ShieldCheck size={24} />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Global Trust</p>
                    <p className="text-2xl font-black text-bnb-cream">{loyaltyData?.trustScore}%</p>
                </div>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-white/5">
        <button
          onClick={() => setActiveTab('bookings')}
          className={clsx(
            "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 -mb-[2px]",
            activeTab === 'bookings'
              ? "text-bnb-accent border-bnb-accent"
              : "text-bnb-silver/40 border-transparent hover:text-bnb-silver/60"
          )}
        >
          Your Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={clsx(
            "px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 -mb-[2px]",
            activeTab === 'favorites'
              ? "text-bnb-accent border-bnb-accent"
              : "text-bnb-silver/40 border-transparent hover:text-bnb-silver/60"
          )}
        >
          Favorites ({favorites.length})
        </button>
      </div>

      {/* Content */}
      <div className="space-y-8">
        {activeTab === 'bookings' ? (
          bookings.length > 0 ? (
            bookings.map((booking: any) => (
              <div key={booking.id} className="glass-panel p-8 rounded-[40px] border-white/5 group hover:bg-white/[0.02] transition-all">
                <div className="grid lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-1 aspect-video lg:aspect-square rounded-3xl overflow-hidden relative">
                    <Image 
                      src={booking.room?.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop'} 
                      alt={booking.room?.name || 'Property image'}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 1024px) 100vw, 25vw"
                    />
                  </div>

                  <div className="lg:col-span-2 flex flex-col justify-center space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={clsx("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                        booking.status === 'confirmed' ? "bg-green-500/10 text-green-400" : "bg-bnb-accent/10 text-bnb-accent")}>
                        {booking.status}
                      </span>
                      <span className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">#{booking.id}</span>
                    </div>
                    <h3 className="text-3xl font-bold text-bnb-cream">{booking.room?.name}</h3>
                    <div className="flex flex-wrap gap-6 text-bnb-silver/60">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-bnb-accent" />
                        <span className="text-sm font-medium">{new Date(booking.check_in).toLocaleDateString()} — {new Date(booking.check_out).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-bnb-accent" />
                        <span className="text-sm font-medium">{booking.room?.address}</span>
                      </div>
                    </div>

                    {/* 2️⃣ EXPERIENCE-FIRST: Smart Itinerary Link */}
                    {booking.status === 'confirmed' && (
                        <div className="pt-4">
                            <Link href={`/my-bookings/${booking.id}/itinerary`}>
                              <button className="flex items-center gap-2 text-xs font-bold text-bnb-accent uppercase tracking-widest group/link">
                                    <Zap size={14} className="fill-bnb-accent" />
                                    View Smart Itinerary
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
                        ${typeof booking.total_amount === 'number' && booking.total_amount > 1000
                          ? (booking.total_amount / 100).toFixed(0)
                          : booking.total_amount}
                      </p>
                    </div>
                    <Link href={`/rooms/${booking.room_id}`} className="w-full">
                      <Button variant="ghost" className="w-full border-white/10 text-xs font-bold uppercase tracking-widest">View Property</Button>
                    </Link>
                    {/* Message Host */}
                    <Link href={`/messaging?booking=${booking.id}`} className="w-full">
                      <Button variant="ghost" className="w-full border-white/10 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                        <MessageSquare size={12} />
                        Message Host
                      </Button>
                    </Link>
                    {/* Write Review — only for completed stays */}
                    {(booking.status === 'checked_out' || booking.status === 'completed') && (
                      <Link href={`/reviews/submit?booking=${booking.id}`} className="w-full">
                        <Button className="w-full bg-bnb-accent text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-bnb-accent/90">
                          <Star size={12} />
                          Write Review
                        </Button>
                      </Link>
                    )}
                    {/* Dispute — for cancelled or problematic bookings */}
                    {(booking.status === 'cancelled' || booking.status === 'checked_out') && (
                      <Link href={`/disputes/new?booking=${booking.id}`} className="w-full">
                        <Button variant="ghost" className="w-full border-red-500/20 text-red-400/60 hover:text-red-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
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
              <p className="text-bnb-silver/40 mt-2 mb-8">Start your global experience today.</p>
              <Link href="/rooms">
                <Button className="btn-primary px-12">Browse Stays</Button>
              </Link>
            </div>
          )
        ) : (
          // Favorites Section
          favorites.length > 0 ? (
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
                          <span className={clsx(
                            "px-2 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest",
                            favorite.type === 'room' ? "bg-bnb-accent/10 text-bnb-accent" :
                            favorite.type === 'experience' ? "bg-purple-400/10 text-purple-400" :
                            "bg-blue-400/10 text-blue-400"
                          )}>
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
                        <span className="text-2xl font-black text-bnb-cream">${favorite.price}</span>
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
              <p className="text-bnb-silver/40 mt-2 mb-8">Save your favorite places, experiences, and services.</p>
              <Link href="/rooms">
                <Button className="btn-primary px-12">Explore</Button>
              </Link>
            </div>
          )
        )}
      </div>
    </div>
  );
}
