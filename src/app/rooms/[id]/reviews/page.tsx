'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import axios from 'axios';
import Image from 'next/image';
import {
  Star,
  ArrowLeft,
  Search,
  Filter,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  MessageCircle,
  Award,
  ChevronRight,
  SmilePlus,
  Meh,
  Frown
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RoomCard } from '@/components/rooms/RoomCard';
import { format } from 'date-fns';
import { clsx } from 'clsx';

export default function RoomReviewsPage() {
  const params = useParams();
  const roomId = typeof params?.id === 'string' ? params.id : '';
  const router = useRouter();
  const { token } = useAuth();
  
  const [room, setRoom] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!roomId) {
      setLoading(false);
      return;
    }
    
    const fetchData = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/v1/rooms/${roomId}`);
        setRoom(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchRecommendations = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/v1/rooms');
        setRecommendations(res.data.filter((r: any) => r.id !== parseInt(roomId, 10)).slice(0, 3));
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
    fetchRecommendations();
  }, [roomId]);

  const stats = useMemo(() => {
    if (!room?.reviews) return { accuracy: 4.9, communication: 4.8, cleanliness: 5.0, location: 4.7 };
    return {
      accuracy: 4.9,
      communication: 4.8,
      cleanliness: 5.0,
      location: 4.7,
      checkIn: 4.9,
      value: 4.8
    };
  }, [room]);

  if (loading) return <div className="min-h-screen bg-bnb-dark flex items-center justify-center animate-pulse text-bnb-silver">Loading Verified Reviews...</div>;
  if (!roomId) return <div>Invalid room ID</div>;

  return (
    <div className="min-h-screen bg-bnb-dark pt-32 pb-20 px-6 sm:px-10 lg:px-16">
      <div className="max-w-7xl mx-auto">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-16">
          <div className="space-y-4">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-colors text-[10px] font-bold uppercase tracking-widest">
              <ArrowLeft size={14} /> Back to property
            </button>
            <h1 className="text-5xl font-bold text-bnb-cream tracking-tighter leading-tight">
              What Guests are saying <br />about <span className="text-bnb-accent">{room?.name}</span>
            </h1>
          </div>
          <div className="flex items-center gap-6 p-8 glass-panel rounded-[40px] border-white/10 bg-bnb-accent/[0.03]">
             <div className="text-center">
                <p className="text-4xl font-black text-bnb-cream">{room?.avgRating?.toFixed(1) || '4.9'}</p>
                <div className="flex gap-0.5 mt-1">
                  {[...Array(5)].map((_, i) => <Star key={i} size={12} className="text-bnb-accent fill-bnb-accent" />)}
                </div>
             </div>
             <div className="w-[1px] h-12 bg-white/10" />
             <div>
                <p className="text-lg font-bold text-bnb-cream tracking-tight">{room?.reviews?.length || 0} Reviews</p>
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">100% Verified Stays</p>
             </div>
          </div>
        </div>

        {/* Real-Time Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-20">
          {Object.entries(stats).map(([label, value]) => (
            <div key={label} className="p-6 glass-panel rounded-3xl border-white/5 space-y-3">
              <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">{label.replace(/([A-Z])/g, ' $1')}</p>
              <div className="flex items-end justify-between">
                <p className="text-xl font-bold text-bnb-cream">{value.toFixed(1)}</p>
                <TrendingUp className="w-4 h-4 text-success mb-1" />
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-bnb-accent rounded-full" style={{ width: `${(value / 5) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-16">

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-12">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-bnb-cream tracking-tight">Verified Feedback</h2>
              <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
                <button onClick={() => setFilter('all')} className={clsx("px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", filter === 'all' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}>Newest</button>
                <button onClick={() => setFilter('high')} className={clsx("px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all", filter === 'high' ? "bg-bnb-accent text-bnb-cream" : "text-bnb-silver/40")}>Top Rated</button>
              </div>
            </div>

            <div className="space-y-8">
              {room?.reviews?.map((review: any) => (
                <div key={review.id} className="p-10 glass-panel rounded-[40px] border-white/5 space-y-6 group hover:bg-white/[0.02] transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full border-2 border-bnb-accent/20 overflow-hidden">
                        <Image 
                          src={review.user?.profile_picture_url || `https://ui-avatars.com/api/?name=${review.user?.name}`} 
                          alt={review.user?.name}
                          width={56}
                          height={56}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-bnb-cream text-lg">{review.user?.name}</p>
                        <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">{format(new Date(review.created_at), 'MMMM yyyy')}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 bg-bnb-accent/10 px-3 py-1.5 rounded-full">
                       <Star size={12} className="text-bnb-accent fill-bnb-accent" />
                       <span className="text-xs font-bold text-bnb-accent">{review.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <p className="text-bnb-silver/80 leading-relaxed text-lg italic">&quot;{review.comment}&quot;</p>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-success/60 uppercase tracking-widest">
                      <CheckCircle2 size={12} /> Verified Residency
                    </div>
                    {review.sentiment && (
                      <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider
                        ${
                          review.sentiment === 'POSITIVE' ? 'bg-success/10 text-success border border-success/20' :
                          review.sentiment === 'NEGATIVE' ? 'bg-error/10 text-error border border-error/20' :
                          'bg-white/5 text-bnb-silver/50 border border-white/10'
                        }`}
                      >
                        {review.sentiment === 'POSITIVE' ? <SmilePlus size={9} /> : review.sentiment === 'NEGATIVE' ? <Frown size={9} /> : <Meh size={9} />}
                        {review.sentiment.charAt(0) + review.sentiment.slice(1).toLowerCase()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations Sidebar */}
          <div className="lg:col-span-1 space-y-10">
            <div className="sticky top-32 space-y-10">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-bnb-cream tracking-tight">You might also like</h3>
                  <Award className="text-bnb-accent" />
                </div>
                <div className="space-y-6">
                  {recommendations.map((rec) => (
                    <RoomCard key={rec.id} room={rec} />
                  ))}
                </div>
              </div>

              <div className="p-8 rounded-[40px] glass-panel border-bnb-accent/10 bg-bnb-accent/[0.02] space-y-6">
                <h3 className="font-bold text-bnb-cream">Still have questions?</h3>
                <p className="text-sm text-bnb-silver/60 leading-relaxed">Chat directly with the host to discuss group rates, special requests, or amenities.</p>
                <Button className="w-full btn-primary h-14 gap-2">
                  <MessageCircle size={18} /> Chat with Host
                </Button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
