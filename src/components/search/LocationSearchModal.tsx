'use client';

import { useState, useEffect } from 'react';
import { Home, Search, X, MapPin, Navigation, Globe } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSet: (location: string) => void;
}

export default function LocationSearchModal({ isOpen, onClose, onLocationSet }: LocationSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      detectUserLocation();
    }
  }, [isOpen]);

  const detectUserLocation = async () => {
    setIsLoading(true);
    try {
      if (!('geolocation' in navigator)) {
        throw new Error('Geolocation not supported by this browser');
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve, 
          reject,
          {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 300000 // 5 minutes
          }
        );
      });
      
      // Use a more reliable reverse geocoding service with multiple fallbacks
      const { latitude, longitude } = position.coords;
      let locationData: string | null = null;
      
      // Try OpenStreetMap Nominatim first
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`,
          {
            headers: {
              'User-Agent': 'BNB-Platform/1.0'
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village;
            const country = data.address.country;
            
            if (city && country) {
              locationData = `${city}, ${country}`;
            } else if (country) {
              locationData = country;
            }
          }
        }
      } catch (nominatimError) {
        console.warn('Nominatim failed, trying fallback:', nominatimError);
      }
      
      // Fallback to BigDataCloud if Nominatim failed
      if (!locationData) {
        try {
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          
          if (response.ok) {
            const data = await response.json();
            if (data.city) {
              locationData = `${data.city}, ${data.countryName}`;
            }
          }
        } catch (bigdataError) {
          console.warn('BigDataCloud failed:', bigdataError);
        }
      }
      
      // Final fallback to coordinates
      if (!locationData) {
        locationData = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      }
      
      setUserLocation(locationData);
      
    } catch (error) {
      // Improve error handling for empty error objects
      let errorMessage = 'Location detection failed';
      let errorCode = 'UNKNOWN';
      
      if (error && typeof error === 'object') {
        if ('code' in error) {
          const geoError = error as { code: number; message: string };
          errorCode = `GEO_${geoError.code}`;
          switch (geoError.code) {
            case 1: // PERMISSION_DENIED
              errorMessage = 'Location permission denied. Please enable location access in your browser settings.';
              break;
            case 2: // POSITION_UNAVAILABLE
              errorMessage = 'Location information unavailable. Please try searching manually.';
              break;
            case 3: // TIMEOUT
              errorMessage = 'Location request timed out. Please try again or search manually.';
              break;
            default:
              errorMessage = `Location error: ${geoError.message || 'Unknown geolocation error'}`;
          }
        } else if ('message' in error) {
          errorMessage = `Location error: ${(error as { message: string }).message}`;
        } else {
          errorMessage = 'Location detection failed with an unknown error';
        }
      } else if (error instanceof Error) {
        errorMessage = `Location error: ${error.message}`;
        errorCode = error.name;
      } else if (typeof error === 'string') {
        errorMessage = `Location error: ${error}`;
        errorCode = 'STRING_ERROR';
      }
      
      // Keep this as a warning so denied permissions do not trigger the Next.js error overlay.
      if (process.env.NODE_ENV === 'development') {
        console.warn('Location detection unavailable:', { errorMessage, errorCode });
      }
      
      // Set user-friendly message for UI display
      setUserLocation(`Location unavailable: ${errorMessage.split('.')[0]}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueWithoutLocation = () => {
    onLocationSet('');
    onClose();
  };

  const handleSetLocation = (location: string) => {
    onLocationSet(location);
    onClose();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleSetLocation(searchQuery.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bnb-dark/95 backdrop-blur-xl">
      <div className="w-full max-w-md mx-4">
        {/* Main Card */}
        <div className="glass-panel rounded-[40px] p-8 border-white/10">
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-bnb-accent/10 rounded-full flex items-center justify-center">
              <Home className="w-12 h-12 text-bnb-accent" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-bnb-cream text-center mb-3 leading-tight">
            Set your home address to find places near you
          </h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-bnb-silver/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter your location..."
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-bnb-cream placeholder:text-bnb-silver/40 focus:outline-none focus:ring-2 focus:ring-bnb-accent/40 focus:border-bnb-accent transition-all"
                autoFocus
              />
            </div>
          </form>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* Detected Location Button */}
            {userLocation && (
              <button
                onClick={() => handleSetLocation(userLocation)}
                className="w-full flex items-center gap-3 p-4 bg-bnb-accent/10 hover:bg-bnb-accent/20 border border-bnb-accent/20 rounded-2xl text-bnb-cream transition-all group"
              >
                <MapPin className="w-5 h-5 text-bnb-accent" />
                <div className="flex-1 text-left">
                  <div className="font-medium">{userLocation}</div>
                  <div className="text-xs text-bnb-silver/60">Use current location</div>
                </div>
              </button>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="w-full flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl text-bnb-silver/60">
                <div className="w-5 h-5 border-2 border-bnb-accent border-t-transparent rounded-full animate-spin" />
                <div className="flex-1">
                  <div className="font-medium">Detecting your location...</div>
                  <div className="text-xs text-bnb-silver/40">Please allow location access</div>
                </div>
              </div>
            )}

            {/* Manual Location Input */}
            {!userLocation && !isLoading && (
              <div className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-sm text-bnb-silver/60 mb-3">Enter your location manually:</p>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g., New York, London, Nairobi..."
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/40 text-sm focus:outline-none focus:ring-2 focus:ring-bnb-accent/40 focus:border-bnb-accent mb-3"
                />
                <button
                  onClick={() => searchQuery.trim() && handleSetLocation(searchQuery.trim())}
                  disabled={!searchQuery.trim()}
                  className="w-full p-2 bg-bnb-accent hover:bg-bnb-accent/90 disabled:bg-white/10 disabled:text-bnb-silver/40 rounded-xl text-bnb-cream font-medium text-sm transition-colors"
                >
                  Use this location
                </button>
                
                {/* Popular Locations */}
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-xs text-bnb-silver/40 mb-2">Popular locations:</p>
                  <div className="flex flex-wrap gap-2">
                    {['Nairobi', 'Mombasa', 'Kisumu', 'London', 'New York', 'Tokyo'].map((city) => (
                      <button
                        key={city}
                        onClick={() => handleSetLocation(city)}
                        className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-bnb-silver/60 hover:text-bnb-cream transition-colors"
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Continue Without Location */}
            <button
              onClick={handleContinueWithoutLocation}
              className="w-full p-4 hover:bg-white/5 border border-white/10 rounded-2xl text-bnb-silver/60 hover:text-bnb-cream transition-all"
            >
              Continue without address
            </button>

            {/* Set Home Address */}
            <button
              onClick={() => {
                const address = prompt('Enter your home address:');
                if (address) {
                  handleSetLocation(address);
                }
              }}
              className="w-full flex items-center justify-center gap-3 p-4 glass-panel hover:bg-white/5 border border-white/10 rounded-2xl text-bnb-cream transition-all"
            >
              <Home className="w-5 h-5 text-bnb-accent" />
              <span>Set home address</span>
            </button>
          </div>

          {/* Skip Link */}
          <div className="mt-6 text-center">
            <button
              onClick={handleContinueWithoutLocation}
              className="text-bnb-silver/40 hover:text-bnb-accent text-sm transition-colors"
            >
              Maybe later
            </button>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="mt-4 text-center">
          <p className="text-xs text-bnb-silver/40">
            <Navigation className="inline w-3 h-3 mr-1" />
            Your location is used to show nearby properties
          </p>
        </div>
      </div>
    </div>
  );
}
