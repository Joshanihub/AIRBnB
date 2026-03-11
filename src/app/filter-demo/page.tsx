'use client';

import { useState, useMemo, Suspense } from 'react';
import { EnhancedFilterSystem } from '@/components/search/EnhancedFilterSystem';
import { ModernDatePicker } from '@/components/search/ModernDatePicker';
import { LocationSuggestions } from '@/components/search/LocationSuggestions';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, Filter, Sparkles, X } from 'lucide-react';

interface FilterState {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceRange: [number, number];
  amenities: string[];
  propertyType: string;
  rating: number | null;
  quickFilters: string[];
}

function FilterDemoContent() {
  const [filters, setFilters] = useState<FilterState>({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    priceRange: [0, 500],
    amenities: [],
    propertyType: '',
    rating: null,
    quickFilters: [],
  });

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);

  const recentSearches = useMemo(() => {
    const now = 1703000000000;
    return [
      { location: 'Nairobi, Kenya', dates: 'Dec 15-20', timestamp: now - 86400000 },
      { location: 'Diani Beach', dates: 'Dec 22-28', timestamp: now - 172800000 },
    ];
  }, []);

  return (
    <div className="min-h-screen bg-bnb-dark">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-110"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&h=900&fit=crop")',
            backgroundPosition: 'center 30%',
            filter: 'blur(1px)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-bnb-dark/40 via-bnb-dark/60 to-bnb-dark/90" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-20 text-center px-4 max-w-4xl mx-auto"
        >
          <div className="flex justify-center gap-3 mb-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 glass-panel rounded-full border border-white/10"
            >
              <Sparkles className="w-4 h-4 text-bnb-accent" />
              <span className="text-xs font-bold text-bnb-cream uppercase tracking-wider">Enhanced Filter System</span>
            </motion.div>
          </div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-5xl md:text-6xl font-bold text-bnb-cream mb-6 tracking-tight leading-tight"
          >
            Modern Search Experience
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-xl text-bnb-silver/80 mb-8 max-w-2xl mx-auto leading-relaxed"
          >
            Discover our comprehensive filter system with persistent selections, modern date picker, and intelligent location suggestions.
          </motion.p>
        </motion.div>
      </section>

      {/* Demo Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Feature Cards */}
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              <div className="glass-panel p-6 rounded-2xl border border-white/10">
                <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center mb-4">
                  <Filter className="w-6 h-6 text-bnb-accent" />
                </div>
                <h3 className="text-xl font-bold text-bnb-cream mb-3">Enhanced Filter System</h3>
                <p className="text-bnb-silver/60 mb-4">
                  Comprehensive filtering with categorized amenities, persistent selections, and individual deselection capabilities.
                </p>
                <ul className="space-y-2 text-sm text-bnb-silver/60">
                  <li>• 17+ amenity categories</li>
                  <li>• Visual filter indicators</li>
                  <li>• One-click deselection</li>
                  <li>• Price range presets</li>
                </ul>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-white/10">
                <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-bnb-accent" />
                </div>
                <h3 className="text-xl font-bold text-bnb-cream mb-3">Modern Date Picker</h3>
                <p className="text-bnb-silver/60 mb-4">
                  Interactive calendar with visual date range selection, quick presets, and night count display.
                </p>
                <ul className="space-y-2 text-sm text-bnb-silver/60">
                  <li>• Visual date range</li>
                  <li>• Quick selections</li>
                  <li>• Night counter</li>
                  <li>• Hover preview</li>
                </ul>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-white/10">
                <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-bnb-accent" />
                </div>
                <h3 className="text-xl font-bold text-bnb-cream mb-3">Smart Location Suggestions</h3>
                <p className="text-bnb-silver/60 mb-4">
                  AI-powered location recommendations with worldwide destinations, trending places, and recent searches.
                </p>
                <ul className="space-y-2 text-sm text-bnb-silver/60">
                  <li>• 50+ worldwide locations</li>
                  <li>• Trending destinations</li>
                  <li>• GPS-based suggestions</li>
                  <li>• Recent search history</li>
                </ul>
              </div>
            </div>

            {/* Interactive Demo Area */}
            <div className="glass-panel p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-bnb-cream mb-6">Try the Enhanced Filter System</h2>
              
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Location Suggestions</h3>
                  <LocationSuggestions
                    value={filters.location}
                    onChange={(value) => setFilters(prev => ({ ...prev, location: value }))}
                    onSelect={(location) => setFilters(prev => ({ ...prev, location }))}
                    isOpen={locationOpen}
                    onOpenChange={setLocationOpen}
                    showRecentSearches={true}
                    recentSearches={recentSearches}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Date Selection</h3>
                  <ModernDatePicker
                    checkIn={filters.checkIn}
                    checkOut={filters.checkOut}
                    onCheckInChange={(date) => setFilters(prev => ({ ...prev, checkIn: date }))}
                    onCheckOutChange={(date) => setFilters(prev => ({ ...prev, checkOut: date }))}
                    isOpen={datePickerOpen}
                    onOpenChange={setDatePickerOpen}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-bnb-cream mb-4">Complete Filter System</h3>
                  <Suspense fallback={<div className="h-32 flex items-center justify-center text-bnb-silver">Loading filters...</div>}>
                    <EnhancedFilterSystem
                      onFiltersChange={(newFilters) => setFilters(newFilters)}
                      initialFilters={filters}
                    />
                  </Suspense>
                </div>
              </div>

              {/* Current Filter State Display */}
              <div className="mt-8 p-6 bg-bnb-accent/5 border border-bnb-accent/20 rounded-xl">
                <h3 className="text-lg font-semibold text-bnb-cream mb-4">Current Filter State</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-bnb-silver/60">Location:</span>
                    <span className="ml-2 text-bnb-cream">{filters.location || 'Not selected'}</span>
                  </div>
                  <div>
                    <span className="text-bnb-silver/60">Dates:</span>
                    <span className="ml-2 text-bnb-cream">
                      {filters.checkIn && filters.checkOut 
                        ? `${filters.checkIn} - ${filters.checkOut}`
                        : 'Not selected'
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-bnb-silver/60">Guests:</span>
                    <span className="ml-2 text-bnb-cream">{filters.guests}</span>
                  </div>
                  <div>
                    <span className="text-bnb-silver/60">Price Range:</span>
                    <span className="ml-2 text-bnb-cream">${filters.priceRange[0]} - ${filters.priceRange[1]}</span>
                  </div>
                  <div>
                    <span className="text-bnb-silver/60">Amenities:</span>
                    <span className="ml-2 text-bnb-cream">
                      {filters.amenities.length > 0 ? filters.amenities.join(', ') : 'None selected'}
                    </span>
                  </div>
                  <div>
                    <span className="text-bnb-silver/60">Property Type:</span>
                    <span className="ml-2 text-bnb-cream">{filters.propertyType || 'Any'}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <Button
                  onClick={() => {
                    setFilters({
                      location: '',
                      checkIn: '',
                      checkOut: '',
                      guests: 1,
                      priceRange: [0, 500],
                      amenities: [],
                      propertyType: '',
                      rating: null,
                      quickFilters: [],
                    });
                  }}
                  variant="outline"
                >
                  Clear All Filters
                </Button>
                <Button
                  onClick={() => {
                    console.log('Current filters:', filters);
                    alert('Filter state logged to console!');
                  }}
                  className="bg-bnb-accent hover:bg-bnb-accent/90"
                >
                  Log Filter State
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-bnb-dark/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-bnb-cream mb-4">Key Features</h2>
            <p className="text-bnb-silver/60 max-w-2xl mx-auto">
              Our enhanced filter system provides a modern, intuitive search experience that meets 2026 expectations.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Persistent Selections',
                description: 'Filters remain active across page navigation and sessions.',
                icon: <Filter className="w-5 h-5" />
              },
              {
                title: 'Individual Deselection',
                description: 'Remove specific filters without clearing everything.',
                icon: <X className="w-5 h-5" />
              },
              {
                title: 'Visual Feedback',
                description: 'Clear indicators for active filters and selection counts.',
                icon: <Sparkles className="w-5 h-5" />
              },
              {
                title: 'Modern UI/UX',
                description: 'Glass morphism design with smooth animations and transitions.',
                icon: <Search className="w-5 h-5" />
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="glass-panel p-6 rounded-xl border border-white/10 text-center"
              >
                <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-bnb-cream mb-2">{feature.title}</h3>
                <p className="text-bnb-silver/60 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function FilterDemoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-bnb-silver">Loading...</div>
      </div>
    }>
      <FilterDemoContent />
    </Suspense>
  );
}