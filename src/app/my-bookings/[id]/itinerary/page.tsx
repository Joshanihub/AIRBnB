'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, MapPin, Clock, Calendar, Zap, Sparkles, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';

export default function SmartItineraryPage() {
  const params = useParams();
  const bookingId = typeof params?.id === 'string' ? params.id : '';
  const router = useRouter();
  
  const [itinerary, setItinerary] = useState<any>(null);
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      try {
        const [itineraryRes, bookingRes] = await Promise.all([
          api.get(`/bookings/${bookingId}/itinerary`),
          api.get(`/bookings/${bookingId}`)
        ]);
        setItinerary(itineraryRes.data);
        setBooking(bookingRes.data);
      } catch (err) {
        console.error('Failed to fetch itinerary', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [bookingId]);

  if (loading) return <div className="pt-40 text-center text-bnb-cream">Generating your smart itinerary...</div>;
  if (!bookingId) return <div>Invalid booking ID</div>;

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 pb-20 px-6 sm:px-10 lg:px-16 max-w-[1000px] mx-auto">
      <Link href="/my-bookings" className="flex items-center gap-2 text-bnb-silver/40 hover:text-bnb-accent transition-all font-bold text-[10px] uppercase tracking-widest mb-12">
        <ChevronLeft size={14} /> Back to bookings
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
        <div>
          <div className="flex items-center gap-2 text-bnb-accent mb-4">
             <Zap size={20} className="fill-bnb-accent" />
             <span className="text-xs font-bold uppercase tracking-[0.2em]">AI-Generated Itinerary</span>
          </div>
          <h1 className="text-5xl font-black text-bnb-cream tracking-tighter">Your Stay at {booking?.room?.name}</h1>
          <p className="text-bnb-silver/40 text-sm mt-2 font-medium uppercase tracking-widest flex items-center gap-2">
            <Calendar size={14} /> {new Date(booking?.check_in).toLocaleDateString()} — {new Date(booking?.check_out).toLocaleDateString()}
          </p>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-bnb-accent/20 bg-bnb-accent/[0.02] flex items-center gap-4">
            <Sparkles className="text-bnb-accent" />
            <div>
                <p className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Optimized For</p>
                <p className="text-sm font-bold text-bnb-cream capitalize">{booking?.room?.experience_tags?.[0]?.replace('-', ' ') || 'General Stay'}</p>
            </div>
        </div>
      </div>

      <div className="space-y-12">
        {itinerary?.plan?.map((day: any, idx: number) => (
          <div key={idx} className="relative pl-12">
            {/* Timeline Line */}
            <div className="absolute left-4 top-0 bottom-0 w-[2px] bg-white/5" />
            <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-bnb-dark border-2 border-bnb-accent flex items-center justify-center z-10">
                <span className="text-[10px] font-black text-bnb-accent">{day.day}</span>
            </div>

            <div className="space-y-8">
                <h2 className="text-2xl font-bold text-bnb-cream">Day {day.day}</h2>
                <div className="grid gap-6">
                    {day.activities.map((activity: any, aIdx: number) => (
                        <div key={aIdx} className="glass-panel p-8 rounded-[32px] border-white/5 flex gap-8 group hover:bg-white/[0.02] transition-all">
                            <div className="text-right shrink-0">
                                <p className="text-xl font-black text-bnb-cream">{activity.time}</p>
                                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest">Local Time</p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{activity.activity}</h3>
                                {activity.location && (
                                    <div className="flex items-center gap-2 text-bnb-silver/40 text-xs font-medium">
                                        <MapPin size={14} /> {activity.location}
                                    </div>
                                )}
                                <p className="text-bnb-silver/60 leading-relaxed text-sm">{activity.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          </div>
        ))}

        <div className="pt-12 flex flex-col items-center gap-8 border-t border-white/5">
            <div className="text-center">
                <CheckCircle2 size={48} className="text-green-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-bnb-cream">Ready for your outcome?</h3>
                <p className="text-bnb-silver/40 mt-2">This itinerary is optimized based on the property&apos;s unique features.</p>
            </div>
            <div className="flex gap-4">
                <Button className="btn-primary px-12 h-14 rounded-2xl">Download PDF</Button>
                <Button variant="ghost" className="h-14 px-8 border-white/10 text-bnb-silver">Sync to Calendar</Button>
            </div>
        </div>
      </div>
    </div>
  );
}
