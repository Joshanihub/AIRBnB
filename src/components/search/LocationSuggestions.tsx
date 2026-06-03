'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Clock, TrendingUp, Navigation, Search, X, ChevronRight, Sparkles, 
  Globe, Plane, Train, Car, Building, Trees, Waves, Mountain, Sun, Heart
} from 'lucide-react';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';

interface Location {
  name: string;
  reason: string;
  type: 'wishlist' | 'seaside' | 'nature' | 'nearby' | 'abroad' | 'lakes' | 'hidden' | 'urban' | 'sights' | 'recent';
  coordinates?: { lat: number; lng: number };
  distance?: number;
  popularity?: number;
}

interface LocationSuggestionsProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (location: string) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  showRecentSearches?: boolean;
  recentSearches?: Array<{ location: string; dates: string; timestamp: number }>;
}

const worldwideLocations: Location[] = [
  // Kenya
  { name: 'Nairobi, Kenya', reason: 'Because your wishlist has stays in Nairobi', type: 'wishlist', popularity: 95 },
  { name: 'Diani Beach', reason: 'For its seaside allure', type: 'seaside', popularity: 88 },
  { name: 'Watamu', reason: 'For nature-lovers', type: 'nature', popularity: 82 },
  { name: 'Mtwapa, Kenya', reason: 'Near you', type: 'nearby', distance: 15 },
  { name: 'Malindi, Kenya', reason: 'For a trip abroad', type: 'abroad', popularity: 79 },
  { name: 'Nanyuki, Kenya', reason: 'For nature-lovers', type: 'nature', popularity: 76 },
  { name: 'Palm Beach, Kenya', reason: 'For its seaside allure', type: 'seaside', popularity: 84 },
  { name: 'Nakuru, Kenya', reason: 'Known for its lakes', type: 'lakes', popularity: 71 },
  { name: 'Kisumu, Kenya', reason: 'For a trip abroad', type: 'abroad', popularity: 68 },
  { name: 'Naivasha, Kenya', reason: 'Known for its lakes', type: 'lakes', popularity: 74 },
  { name: 'Eldoret, Kenya', reason: 'For a trip abroad', type: 'abroad', popularity: 65 },
  { name: 'Voi, Kenya', reason: 'A hidden gem', type: 'hidden', popularity: 61 },
  { name: 'Athi River, Kenya', reason: 'For a trip abroad', type: 'abroad', popularity: 59 },
  { name: 'Ukunda, Kenya', reason: 'Near you', type: 'nearby', distance: 25 },
  { name: 'Kakamega, Kenya', reason: 'For a trip abroad', type: 'abroad', popularity: 57 },
  
  // Tanzania
  { name: 'Dar es Salaam, Tanzania', reason: 'A hidden gem', type: 'hidden', popularity: 78 },
  { name: 'Zanzibar, Tanzania', reason: 'For its pristine beaches', type: 'seaside', popularity: 92 },
  { name: 'Arusha, Tanzania', reason: 'Gateway to safari', type: 'nature', popularity: 85 },
  
  // South Africa
  { name: 'Cape Town, South Africa', reason: 'For sights like Kirstenbosch National Botanical Garden', type: 'sights', popularity: 94 },
  { name: 'Johannesburg, South Africa', reason: 'Urban adventures await', type: 'urban', popularity: 87 },
  { name: 'Durban, South Africa', reason: 'For its golden beaches', type: 'seaside', popularity: 81 },
  
  // Europe
  { name: 'Paris, France', reason: 'City of Light and romance', type: 'sights', popularity: 96 },
  { name: 'London, United Kingdom', reason: 'Historic landmarks and culture', type: 'sights', popularity: 95 },
  { name: 'Rome, Italy', reason: 'Ancient history and cuisine', type: 'sights', popularity: 93 },
  { name: 'Barcelona, Spain', reason: 'Beaches and architecture', type: 'seaside', popularity: 90 },
  { name: 'Amsterdam, Netherlands', reason: 'Canals and culture', type: 'urban', popularity: 88 },
  { name: 'Berlin, Germany', reason: 'History and modern art', type: 'urban', popularity: 86 },
  { name: 'Istanbul, Türkiye', reason: 'For sights like Galata Tower', type: 'sights', popularity: 89 },
  { name: 'Athens, Greece', reason: 'Ancient civilization', type: 'sights', popularity: 84 },
  
  // Americas
  { name: 'New York, USA', reason: 'The city that never sleeps', type: 'urban', popularity: 97 },
  { name: 'Los Angeles, USA', reason: 'Entertainment and beaches', type: 'seaside', popularity: 91 },
  { name: 'Miami, USA', reason: 'Art deco and nightlife', type: 'seaside', popularity: 85 },
  { name: 'Chicago, USA', reason: 'Architecture and deep-dish pizza', type: 'urban', popularity: 83 },
  { name: 'Toronto, Canada', reason: 'Multicultural hub', type: 'urban', popularity: 82 },
  { name: 'Vancouver, Canada', reason: 'Mountains and ocean', type: 'nature', popularity: 87 },
  { name: 'Mexico City, Mexico', reason: 'Rich culture and cuisine', type: 'urban', popularity: 80 },
  { name: 'Cancún, Mexico', reason: 'Caribbean paradise', type: 'seaside', popularity: 89 },
  
  // Asia
  { name: 'Tokyo, Japan', reason: 'Modern meets traditional', type: 'urban', popularity: 95 },
  { name: 'Bangkok, Thailand', reason: 'Street food and temples', type: 'urban', popularity: 86 },
  { name: 'Singapore', reason: 'Garden city and food paradise', type: 'urban', popularity: 90 },
  { name: 'Dubai, UAE', reason: 'Luxury and innovation', type: 'urban', popularity: 88 },
  { name: 'Bali, Indonesia', reason: 'Tropical paradise', type: 'seaside', popularity: 93 },
  { name: 'Seoul, South Korea', reason: 'K-culture and technology', type: 'urban', popularity: 84 },
  
  // Australia
  { name: 'Sydney, Australia', reason: 'Harbor and beaches', type: 'seaside', popularity: 91 },
  { name: 'Melbourne, Australia', reason: 'Arts and coffee culture', type: 'urban', popularity: 87 },
  
  // Other
  { name: 'Marrakech, Morocco', reason: 'Exotic markets and culture', type: 'urban', popularity: 82 },
  { name: 'Cairo, Egypt', reason: 'Ancient wonders', type: 'sights', popularity: 85 },
  { name: 'Rio de Janeiro, Brazil', reason: 'Beaches and carnival', type: 'seaside', popularity: 88 },
  { name: 'Buenos Aires, Argentina', reason: 'Tango and wine', type: 'urban', popularity: 79 },
  { name: 'Harare, Zimbabwe', reason: 'For a trip abroad', type: 'abroad', popularity: 63 },
];

const locationTypeIcons = {
  seaside: '🏖️',
  nature: '🌿',
  nearby: <MapPin className="w-4 h-4" />,
  urban: '🏙️',
  sights: '🏛️',
  lakes: '🏞️',
  hidden: '💎',
  wishlist: <Heart className="w-4 h-4" />,
  abroad: <Plane className="w-4 h-4" />,
  recent: <Clock className="w-4 h-4" />,
};

const locationTypeColors = {
  seaside: 'from-blue-500/20 to-cyan-500/10',
  nature: 'from-green-500/20 to-emerald-500/10',
  nearby: 'from-green-500/20 to-emerald-500/10',
  urban: 'from-bnb-accent/20 to-bnb-primary-500/10',
  sights: 'from-orange-500/20 to-yellow-500/10',
  lakes: 'from-cyan-500/20 to-blue-500/10',
  hidden: 'from-yellow-500/20 to-orange-500/10',
  wishlist: 'from-bnb-accent/20 to-bnb-primary-500/10',
  abroad: 'from-blue-500/20 to-indigo-500/10',
  recent: 'from-bnb-accent/20 to-bnb-primary-500/10',
};

export function LocationSuggestions({ 
  value, 
  onChange, 
  onSelect, 
  isOpen = false, 
  onOpenChange,
  className,
  showRecentSearches = true,
  recentSearches = []
}: LocationSuggestionsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'trending' | 'nearby' | 'worldwide' | 'recent'>('trending');

  // Filter locations based on search input
  const filteredLocations = useMemo(() => {
    if (!value.trim()) return worldwideLocations;
    
    const searchLower = value.toLowerCase();
    return worldwideLocations.filter(location => 
      location.name.toLowerCase().includes(searchLower) ||
      location.reason.toLowerCase().includes(searchLower)
    );
  }, [value]);

  // Get locations by category
  const trendingLocations = useMemo(() => 
    worldwideLocations
      .filter(loc => ['seaside', 'urban', 'sights'].includes(loc.type))
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
      .slice(0, 8),
  []);

  const nearbyLocations = useMemo(() => 
    worldwideLocations
      .filter(loc => loc.type === 'nearby')
      .sort((a, b) => (a.distance || 0) - (b.distance || 0)),
  [worldwideLocations]);

  const worldwideLocationsByRegion = useMemo(() => {
    const regions = {
      'Africa': worldwideLocations.filter(loc => 
        loc.name.includes('Kenya') || loc.name.includes('Tanzania') || 
        loc.name.includes('South Africa') || loc.name.includes('Morocco') || 
        loc.name.includes('Egypt') || loc.name.includes('Zimbabwe') || loc.name.includes('Harare')
      ),
      'Europe': worldwideLocations.filter(loc => 
        loc.name.includes('France') || loc.name.includes('United Kingdom') || 
        loc.name.includes('Italy') || loc.name.includes('Spain') || 
        loc.name.includes('Netherlands') || loc.name.includes('Germany') || 
        loc.name.includes('Türkiye') || loc.name.includes('Greece')
      ),
      'Americas': worldwideLocations.filter(loc => 
        loc.name.includes('USA') || loc.name.includes('Canada') || 
        loc.name.includes('Mexico') || loc.name.includes('Brazil') || 
        loc.name.includes('Argentina')
      ),
      'Asia': worldwideLocations.filter(loc => 
        loc.name.includes('Japan') || loc.name.includes('Thailand') || 
        loc.name.includes('Singapore') || loc.name.includes('Dubai') || 
        loc.name.includes('Indonesia') || loc.name.includes('South Korea')
      ),
      'Oceania': worldwideLocations.filter(loc => 
        loc.name.includes('Australia')
      ),
    };
    return regions;
  }, []);

  const handleLocationSelect = (location: string) => {
    onSelect(location);
    onOpenChange?.(false);
  };

  const handleNearMe = () => {
    handleLocationSelect('Near me');
  };

  return (
    <div className={clsx('relative', className)}>
      {/* Search Input */}
      <div className="relative">
        <div className="flex items-center gap-3 bg-bnb-glass/20 rounded-2xl px-5 py-4 border border-bnb-silver/20 hover:border-bnb-accent/30 focus-within:border-bnb-accent/50 transition-all duration-300">
          <Search className="w-5 h-5 text-bnb-silver/60" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => onOpenChange?.(true)}
            placeholder="Where to?"
            className="flex-1 bg-transparent text-bnb-cream placeholder:text-bnb-silver/50 outline-none text-base font-medium"
          />
          {value && (
            <button
              onClick={() => onChange('')}
              className="p-2 rounded-xl text-bnb-silver/40 hover:text-bnb-cream hover:bg-white/10 transition-all duration-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => onOpenChange?.(false)}
              className="fixed inset-0 bg-black/60 z-[200]" 
            />
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="absolute top-full left-0 right-0 mt-2 bg-bnb-dark border border-bnb-silver/20 rounded-2xl shadow-2xl z-[201] max-h-[80vh] overflow-hidden"
              style={{ width: 'min(800px, 90vw)' }}
            >
              {/* Tab Navigation */}
              <div className="flex items-center gap-1 p-2 border-b border-bnb-silver/10">
                {[
                  { id: 'trending', label: 'Trending', icon: <TrendingUp className="w-4 h-4" /> },
                  { id: 'nearby', label: 'Near me', icon: <Navigation className="w-4 h-4" /> },
                  { id: 'worldwide', label: 'Worldwide', icon: <Globe className="w-4 h-4" /> },
                  { id: 'recent', label: 'Recent', icon: <Clock className="w-4 h-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={clsx(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                      activeTab === tab.id
                        ? 'bg-bnb-accent/10 text-bnb-accent border border-bnb-accent/30'
                        : 'text-bnb-silver/60 hover:text-bnb-cream hover:bg-bnb-glass/20'
                    )}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content Area */}
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {/* Search Results */}
                {value && (
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-bnb-cream mb-4">Search Results</h4>
                    <div className="space-y-2">
                      {filteredLocations.slice(0, 6).map((location) => (
                        <button
                          key={location.name}
                          onClick={() => handleLocationSelect(location.name)}
                          className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group"
                        >
                          <div className={clsx(
                            'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
                            locationTypeColors[location.type]
                          )}>
                            {typeof locationTypeIcons[location.type] === 'string' 
                              ? <span className="text-lg">{locationTypeIcons[location.type]}</span>
                              : locationTypeIcons[location.type]
                            }
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">
                              {location.name}
                            </p>
                            <p className="text-sm text-bnb-silver/60">{location.reason}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trending Destinations */}
                {activeTab === 'trending' && !value && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <h4 className="text-sm font-semibold text-bnb-cream">Trending Destinations</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {trendingLocations.map((location) => (
                        <button
                          key={location.name}
                          onClick={() => handleLocationSelect(location.name)}
                          className="text-left p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group"
                        >
                          <div className="flex items-start gap-3">
                            <div className={clsx(
                              'w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br',
                              locationTypeColors[location.type]
                            )}>
                              {typeof locationTypeIcons[location.type] === 'string' 
                                ? <span className="text-sm">{locationTypeIcons[location.type]}</span>
                                : locationTypeIcons[location.type]
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-bnb-cream truncate group-hover:text-bnb-accent transition-colors">
                                {location.name}
                              </p>
                              <p className="text-xs text-bnb-silver/60 line-clamp-2">{location.reason}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nearby Locations */}
                {activeTab === 'nearby' && !value && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Navigation className="w-4 h-4 text-bnb-accent" />
                      <h4 className="text-sm font-semibold text-bnb-cream">Find what's around you</h4>
                    </div>
                    <p className="text-sm text-bnb-silver/60 mb-4">Nearby locations based on your GPS</p>
                    
                    <button
                      onClick={handleNearMe}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-bnb-accent/5 border border-bnb-accent/30 hover:bg-bnb-accent/10 transition-all duration-300 mb-4 group"
                    >
                      <div className="w-12 h-12 bg-bnb-accent/20 rounded-xl flex items-center justify-center group-hover:bg-bnb-accent/30 transition-colors">
                        <Navigation className="w-6 h-6 text-bnb-accent" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-bold text-bnb-cream group-hover:text-bnb-accent transition-colors">Near me</p>
                        <p className="text-sm text-bnb-silver/60">Use my current location</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                    </button>

                    <div className="space-y-2">
                      {nearbyLocations.map((location) => (
                        <button
                          key={location.name}
                          onClick={() => handleLocationSelect(location.name)}
                          className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group"
                        >
                          <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-green-400" />
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">
                              {location.name}
                            </p>
                            <p className="text-sm text-bnb-silver/60">
                              {location.distance} km away • {location.reason}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Worldwide Locations */}
                {activeTab === 'worldwide' && !value && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <h4 className="text-sm font-semibold text-bnb-cream">Worldwide Destinations</h4>
                    </div>
                    
                    {Object.entries(worldwideLocationsByRegion).map(([region, locations]) => (
                      <div key={region} className="mb-6">
                        <h5 className="text-xs font-bold text-bnb-silver/60 uppercase tracking-wider mb-3">{region}</h5>
                        <div className="grid grid-cols-2 gap-2">
                          {locations.slice(0, 4).map((location) => (
                            <button
                              key={location.name}
                              onClick={() => handleLocationSelect(location.name)}
                              className="text-left p-3 rounded-lg hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-silver/30 group"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors truncate">
                                    {location.name}
                                  </p>
                                  <p className="text-xs text-bnb-silver/60 mt-1 truncate">{location.reason}</p>
                                </div>
                                <div className="ml-2">
                                  <div className={clsx(
                                    'w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br',
                                    locationTypeColors[location.type]
                                  )}>
                                    {typeof locationTypeIcons[location.type] === 'string' 
                                      ? <span className="text-xs">{locationTypeIcons[location.type]}</span>
                                      : locationTypeIcons[location.type]
                                    }
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent Searches */}
                {activeTab === 'recent' && !value && recentSearches.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-bnb-accent" />
                        <h4 className="text-sm font-semibold text-bnb-cream">Recent Searches</h4>
                      </div>
                      <button
                        onClick={() => {/* Clear recent searches */}}
                        className="text-xs text-bnb-silver/60 hover:text-bnb-accent transition-colors"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="space-y-2">
                      {recentSearches.slice(0, 5).map((search) => (
                        <button
                          key={`${search.location}-${search.timestamp}`}
                          onClick={() => handleLocationSelect(search.location)}
                          className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-bnb-glass/20 transition-all duration-300 border border-bnb-silver/20 hover:border-bnb-accent/30 group"
                        >
                          <div className="w-12 h-12 bg-bnb-accent/10 rounded-xl flex items-center justify-center">
                            <Clock className="w-5 h-5 text-bnb-accent" />
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-medium text-bnb-cream group-hover:text-bnb-accent transition-colors">
                              {search.location}
                            </p>
                            <p className="text-sm text-bnb-silver/60">{search.dates}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-bnb-silver/40 group-hover:text-bnb-accent transition-colors" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
