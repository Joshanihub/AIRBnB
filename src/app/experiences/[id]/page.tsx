'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Clock, Star, MapPin, ArrowLeft,
  Calendar, Users, ShieldCheck,
  Share2, Heart, ChevronRight,
  Compass, Info, Zap
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Experience } from '@/types';
import axios from 'axios';

export default function ExperienceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [experience, setExperience] = useState<Experience | null>(null);
  const [recommendations, setRecommendations] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
        const [expRes, recsRes] = await Promise.all([
          axios.get(`${API_URL}/experiences/${id}`),
          axios.get(`${API_URL}/experiences`)
        ]);

        setExperience(expRes.data);
        // Recommend other experiences in same category, excluding current
        setRecommendations(recsRes.data.filter((e: Experience) =>
          e.category === expRes.data.category && e.id !== parseInt(id as string)
        ).slice(0, 3));

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-bnb-accent/20 rounded-2xl flex items-center justify-center">
          <Compass className="w-6 h-6 text-bnb-accent animate-spin" />
        </div>
        <p className="text-bnb-silver/40 text-[10px] font-bold uppercase tracking-widest">Loading Adventure...</p>
      </div>
    </div>
  );

  if (!experience) return null;

  return (
    <div className="min-h-screen bg-bnb-dark pb-20">
      {/* Hero Gallery */}
      <div className="relative h-[60vh] md:h-[75vh] w-full">
        <img
          src={experience.images?.[0] || 'https://images.unsplash.com/photo-1516422317184-268504999c4d'}
          className="w-full h-full object-cover"
          alt={experience.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-bnb-dark/40" />

        <div className="absolute top-28 left-6 right-6 flex justify-between items-center max-w-[1400px] mx-auto w-full px-6">
          <button onClick={() => router.back()} className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-bnb-cream border border-white/10 hover:bg-bnb-accent transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-3">
            <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-bnb-cream border border-white/10 hover:text-bnb-accent transition-all">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-2xl flex items-center justify-center text-bnb-cream border border-white/10 hover:text-red-400 transition-all">
              <Heart className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="absolute bottom-12 left-6 right-6 max-w-[1400px] mx-auto w-full px-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-bnb-accent rounded-full text-[10px] font-bold text-bnb-cream uppercase tracking-widest mb-6">
            Admin Featured {experience.category}
          </div>
          <h1 className="text-4xl md:text-7xl font-bold text-bnb-cream tracking-tighter mb-4 max-w-4xl leading-[1.1]">
            {experience.name}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-bnb-silver">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 fill-bnb-accent text-bnb-accent" />
              <span className="text-sm font-bold text-bnb-cream">4.9 (Verified)</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-bnb-accent" />
              <span className="text-sm font-bold">{experience.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-bnb-accent" />
              <span className="text-sm font-bold">{experience.address}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 grid lg:grid-cols-3 gap-16 mt-16">
        {/* Left Content */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-bnb-cream mb-6 flex items-center gap-3">
              <Info className="w-6 h-6 text-bnb-accent" />
              About this experience
            </h2>
            <p className="text-bnb-silver/60 text-lg leading-relaxed">
              {experience.description || "Experience the breathtaking beauty and rich culture of this unique destination. Our expert-led tours ensure an unforgettable adventure into the heart of the wild."}
            </p>
          </section>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Safety First', sub: 'Expert Guides', icon: <ShieldCheck /> },
              { label: 'Instant', sub: 'Confirmation', icon: <Zap /> },
              { label: 'Private', sub: 'Groups Only', icon: <Users /> },
              { label: 'Flexible', sub: 'Cancellation', icon: <Calendar /> },
            ].map((item, i) => (
              <div key={i} className="glass-panel p-6 rounded-3xl border-white/5 text-center">
                <div className="w-10 h-10 bg-bnb-accent/10 rounded-xl flex items-center justify-center text-bnb-accent mx-auto mb-4">
                  {item.icon}
                </div>
                <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest mb-1">{item.label}</p>
                <p className="text-[9px] text-bnb-silver/40 font-bold uppercase">{item.sub}</p>
              </div>
            ))}
          </div>

          {/* Recommendations Section */}
          {recommendations.length > 0 && (
            <section className="pt-12 border-t border-white/5">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-bnb-cream uppercase tracking-widest text-[11px]">More Recommended {experience.category}s</h3>
                <Link href="/experiences" className="text-bnb-accent text-[10px] font-bold uppercase tracking-widest hover:text-bnb-cream transition-colors">View All —</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {recommendations.map((rec) => (
                  <TouchableOpacity
                    key={rec.id}
                    onClick={() => router.push(`/experiences/${rec.id}`)}
                    className="group"
                  >
                    <div className="relative h-64 rounded-3xl overflow-hidden mb-4">
                      <img src={rec.images?.[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/20" />
                    </div>
                    <h4 className="font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">{rec.name}</h4>
                    <p className="text-xs text-bnb-silver/40 font-bold uppercase mt-1">From ${rec.price}</p>
                  </TouchableOpacity>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar - Booking Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 glass-panel p-8 rounded-[40px] border-white/10 shadow-2xl">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest mb-1">Price per person</p>
                <p className="text-4xl font-bold text-bnb-cream">${experience.price}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-bnb-accent font-bold text-xs mb-1">
                  <Star className="w-3.5 h-3.5 fill-bnb-accent" />
                  <span>4.9</span>
                </div>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase">120 Reviews</p>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                <p className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest mb-1">Selected Date</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-bnb-cream">Select a date</span>
                  <Calendar className="w-4 h-4 text-bnb-accent" />
                </div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
                <p className="text-[9px] text-bnb-silver/40 uppercase font-bold tracking-widest mb-1">Guests</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-bnb-cream">1 Guest</span>
                  <Users className="w-4 h-4 text-bnb-accent" />
                </div>
              </div>
            </div>

            <Button className="w-full py-5 rounded-2xl text-lg group">
              Confirm Booking
              <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>

            <p className="text-center text-[10px] text-bnb-silver/30 font-bold uppercase tracking-widest mt-6">
              Official Admin Experience &copy; 2024
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Custom wrapper to simulate Touchable effect on Web
const TouchableOpacity = ({ children, onClick, className }: any) => (
  <div onClick={onClick} className={`${className} cursor-pointer active:scale-[0.98] transition-all`}>
    {children}
  </div>
);
