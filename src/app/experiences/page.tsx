'use client';

import { useState } from 'react';
import { Compass, Search, Map as MapIcon, List, Clock, Star, Filter, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';

const CATEGORIES = [
  { name: 'All', icon: <Compass className="w-4 h-4" /> },
  { name: 'Safari', icon: <Compass className="w-4 h-4" /> },
  { name: 'Water Sport', icon: <Compass className="w-4 h-4" /> },
  { name: 'Tour', icon: <Compass className="w-4 h-4" /> },
  { name: 'Activity', icon: <Compass className="w-4 h-4" /> },
];

const mockExperiences = [
  { id: 1, name: 'Maasai Mara Wildlife Safari', category: 'Safari', price: 450, rating: 4.9, image: 'https://images.unsplash.com/photo-1516422317184-268504999c4d', duration: '3 Days', reviews: 124 },
  { id: 2, name: 'Diani Beach Scuba Diving', category: 'Water Sport', price: 120, rating: 4.8, image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5', duration: '4 Hours', reviews: 89 },
  { id: 3, name: 'Lamu Old Town Walking Tour', category: 'Tour', price: 40, rating: 4.7, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48', duration: '3 Hours', reviews: 56 },
  { id: 4, name: 'Mt. Kenya Day Hike', category: 'Activity', price: 90, rating: 4.9, image: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3', duration: '1 Day', reviews: 42 },
  { id: 5, name: 'Hell\'s Gate Biking Safari', category: 'Safari', price: 65, rating: 4.6, image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55', duration: '5 Hours', reviews: 112 },
  { id: 6, name: 'Watamu Dolphin Watching', category: 'Water Sport', price: 80, rating: 4.8, image: 'https://images.unsplash.com/photo-1544923246-77307dd654ca', duration: '3 Hours', reviews: 75 },
];

export default function ExperiencesPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = mockExperiences.filter(exp => {
    const matchesCategory = activeCategory === 'All' || exp.category === activeCategory;
    const matchesSearch = exp.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-bnb-dark pt-36 md:pt-44">
      {/* Search and Category Bar */}
      <div className="sticky top-20 md:top-24 z-30 px-6 sm:px-10 lg:px-16 pb-8 bg-bnb-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto pt-8">
          <div className="flex flex-col lg:flex-row gap-8 items-center justify-between mb-10">
            <div className="w-full lg:w-auto">
              <h1 className="text-3xl md:text-5xl font-bold text-bnb-cream tracking-tighter mb-2">Experiences</h1>
              <p className="text-bnb-silver/40 text-sm font-medium uppercase tracking-widest">Discover the extraordinary</p>
            </div>

            <form className="relative w-full lg:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors" />
              <input
                type="text"
                placeholder="Find safaris, tours, activities..."
                className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/5 rounded-2xl text-sm focus:ring-1 focus:ring-bnb-accent/50 outline-none transition-all placeholder:text-bnb-silver/30 text-bnb-cream"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={clsx(
                  "flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                  activeCategory === cat.name
                    ? "bg-bnb-accent text-bnb-cream shadow-lg shadow-bnb-accent/20"
                    : "bg-white/5 text-bnb-silver/40 hover:bg-white/10 hover:text-bnb-silver border border-white/5"
                )}
              >
                {cat.icon}
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
          {filtered.length > 0 ? (
            filtered.map((exp) => (
              <div key={exp.id} className="group cursor-pointer">
                <div className="relative h-[400px] rounded-[32px] overflow-hidden mb-6 shadow-2xl">
                  <img
                    src={exp.image}
                    alt={exp.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bnb-dark via-transparent to-transparent opacity-60" />

                  <div className="absolute top-6 left-6 flex gap-2">
                    <div className="px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-bold text-bnb-cream uppercase tracking-widest">
                      {exp.category}
                    </div>
                  </div>

                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="flex items-center gap-1 text-bnb-accent mb-2">
                      <Star className="w-3.5 h-3.5 fill-bnb-accent" />
                      <span className="text-xs font-bold text-bnb-cream">{exp.rating} <span className="text-bnb-silver/40 font-medium">({exp.reviews})</span></span>
                    </div>
                    <h3 className="text-2xl font-bold text-bnb-cream mb-4 line-clamp-2 leading-tight">{exp.name}</h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-bnb-silver/60">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">{exp.duration}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-bnb-silver/40 uppercase font-bold tracking-widest leading-none mb-1">From</p>
                        <p className="text-xl font-bold text-bnb-cream leading-none">${exp.price}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Button variant="secondary" className="w-full py-4 rounded-2xl bg-white/5 border-white/5 text-xs group-hover:bg-bnb-accent group-hover:text-bnb-cream transition-all">
                  Book Experience
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            ))
          ) : (
            <div className="col-span-full py-40 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-[30px] mx-auto flex items-center justify-center mb-6">
                 <Compass className="w-8 h-8 text-bnb-silver/10" />
              </div>
              <h3 className="text-xl font-bold text-bnb-cream mb-2">No experiences found</h3>
              <p className="text-bnb-silver/40 text-sm max-w-xs mx-auto">Try adjusting your filters or search query to discover new adventures.</p>
              <button
                onClick={() => {setActiveCategory('All'); setSearchQuery('');}}
                className="mt-8 text-bnb-accent font-bold uppercase tracking-widest text-[10px] border-b border-bnb-accent/20 pb-1"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
