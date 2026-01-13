'use client';

import { useState, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface LocationPromptProps {
  onLocationFound: (lat: number, lng: number) => void;
}

export const LocationPrompt = ({ onLocationFound }: LocationPromptProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const locationChoice = localStorage.getItem('bnb-location-choice');
    
    // If permission is already granted in browser, try to get it silently
    if (locationChoice === 'granted') {
      navigator.geolocation.getCurrentPosition(
        (position) => onLocationFound(position.coords.latitude, position.coords.longitude),
        () => setIsVisible(true) // Fallback to prompt if silent fetch fails
      );
      return;
    }

    // Show prompt after a delay if they haven't dismissed it recently
    if (locationChoice !== 'dismissed') {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [onLocationFound]);

  const handleAllow = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          localStorage.setItem('bnb-location-choice', 'granted');
          onLocationFound(position.coords.latitude, position.coords.longitude);
          setIsLocating(false);
          setIsVisible(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLocating(false);
          // Don't show again in this session if they blocked it
          localStorage.setItem('bnb-location-choice', 'dismissed');
          setIsVisible(false);
        }
      );
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('bnb-location-choice', 'dismissed');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] w-[calc(100%-3rem)] max-w-lg">
      <div className="glass-panel p-6 rounded-[32px] shadow-2xl border-bnb-accent/20 animate-in slide-in-from-bottom-8 duration-700">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-bnb-accent/10 rounded-2xl flex items-center justify-center text-bnb-accent shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-bnb-cream font-bold text-lg mb-1">Find BnBs near you?</h3>
            <p className="text-bnb-silver/60 text-sm leading-relaxed mb-4">
              Enable location to discover exclusive properties and hidden gems in your current area.
            </p>
            <div className="flex gap-3">
              <Button 
                onClick={handleAllow} 
                disabled={isLocating}
                className="btn-primary flex-1 py-3 text-sm"
              >
                {isLocating ? 'Locating...' : 'Allow Access'}
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleDismiss}
                className="text-bnb-silver flex-1 py-3 text-sm"
              >
                Maybe Later
              </Button>
            </div>
          </div>
          <button 
            onClick={handleDismiss}
            className="text-bnb-silver/20 hover:text-bnb-cream transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
