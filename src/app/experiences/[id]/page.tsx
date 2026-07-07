'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Clock, Star, MapPin, ArrowLeft,
  Users, ShieldCheck, Share2, Heart,
  ChevronRight, Compass, Info, Zap, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SingleDatePicker } from '@/components/search/SingleDatePicker';
import { Experience } from '@/types';
import { useAuth } from '@/hooks/useUnifiedAuth';
import Link from 'next/link';
import axios from 'axios';

export default function ExperienceDetailsPage() {
  const params = useParams();
  const id = typeof params?.id === 'string' ? params.id : '';
  const router = useRouter();
  const { user } = useAuth();

  const [experience, setExperience] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [guests, setGuests] = useState(1);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    const fetchExp = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
        const res = await axios.get(`${API_URL}/experiences/${id}`);
        setExperience(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExp();
  }, [id]);

  const handleBookingStart = () => {
    if (!id) return;
    if (!user) {
      router.push(`/login?redirect=/experiences/${id}`);
      return;
    }
    if (!selectedDate) {
      alert("Please select a date for your adventure.");
      return;
    }
    router.push(`/checkout/experience/${id}?date=${selectedDate}&guests=${guests}`);
  };

  if (loading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <Compass className="w-12 h-12 text-bnb-accent animate-spin" />
    </div>
  );
  if (!id) return <div>Invalid experience ID</div>;

  if (!experience) return (
    <div className="min-h-screen bg-bnb-dark pt-40 text-center">
      <h1 className="text-2xl font-bold text-bnb-cream">Adventure not found</h1>
      <Link href="/experiences" className="text-bnb-accent mt-4 block underline">Back to Discovery</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-bnb-dark pb-20">
      {/* Hero Header */}
      <div className="relative h-[60vh] md:h-[75vh] w-full" id="photos">
        <Image
          src={experience.images?.[0] || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop'}
          alt={experience.name}
          fill
          className="w-full h-full object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-bnb-dark/40" />
        
        {/* Show all photos button - Hearth style */}
        {experience.images && experience.images.length > 1 && (
          <div className="absolute bottom-12 right-6">
            <button 
              onClick={() => {
                // Scroll to the photo gallery section
                const galleryElement = document.getElementById('photos');
                if (galleryElement) {
                  galleryElement.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="flex items-center gap-2 px-3 py-2 bg-black/60 backdrop-blur-sm rounded-lg border border-white/10 hover:bg-black/80 transition-colors"
            >
              <div className="w-4 h-4 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-white">
                  <path fillRule="evenodd" d="M3 11.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-10-5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>
                </svg>
              </div>
              <span className="text-white text-sm font-medium">Show all photos</span>
            </button>
          </div>
        )}
        
        <div className="absolute top-28 left-6 right-6 max-w-[1400px] mx-auto w-full px-6 flex justify-between items-center">
          <button onClick={() => router.back()} className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-bnb-cream border border-white/10 hover:bg-bnb-accent transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-12 left-6 right-6 max-w-[1400px] mx-auto w-full px-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-bnb-accent rounded-full text-[10px] font-bold text-bnb-cream uppercase tracking-widest mb-6">Admin Featured {experience.category}</div>
          <h1 className="text-4xl md:text-7xl font-bold text-bnb-cream tracking-tighter mb-4">{experience.name}</h1>
          <div className="flex gap-6 text-bnb-silver">
            <div className="flex items-center gap-2"><Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" /> <span className="font-bold text-bnb-cream">4.9 Verified</span></div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-bnb-accent" /> <span>{experience.duration}</span></div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 grid lg:grid-cols-3 gap-16 mt-16">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-bnb-cream mb-6 flex items-center gap-3">
              <Info className="w-6 h-6 text-bnb-accent" /> About this adventure
            </h2>
            <p className="text-bnb-silver/60 text-lg leading-relaxed">{experience.description}</p>
          </section>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[{ label: 'Safety First', icon: <ShieldCheck /> }, { label: 'Instant', icon: <Zap /> }, { label: 'Private', icon: <Users /> }, { label: 'Flexible', icon: <Calendar /> }].map((item, i) => (
              <div key={i} className="glass-panel p-6 rounded-3xl border-white/5 text-center">
                <div className="w-10 h-10 bg-bnb-accent/10 rounded-xl flex items-center justify-center text-bnb-accent mx-auto mb-4">{item.icon}</div>
                <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Booking Selector */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 glass-panel p-8 rounded-[40px] border-white/10 shadow-2xl">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest mb-1">Price per person</p>
                <p className="text-4xl font-bold text-bnb-cream">${experience.price}</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest block mb-2">Select Date</label>
                <div className="relative">
                  <SingleDatePicker
                    date={selectedDate}
                    onChange={setSelectedDate}
                    className="w-full"
                  />
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                <label className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest">Guests</label>
                <div className="flex gap-3">
                  <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver">-</button>
                  <span className="text-xs font-bold text-bnb-cream">{guests}</span>
                  <button onClick={() => setGuests(guests + 1)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-bnb-silver">+</button>
                </div>
              </div>
            </div>

            <Button onClick={handleBookingStart} className="btn-primary w-full h-16 text-lg group">
              Start Booking Process <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
