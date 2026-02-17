'use client';

import { useState, useEffect, useCallback } from 'react';

interface Location {
  address: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  country?: string;
}

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  image: string;
  distance?: number;
  description?: string;
  currency?: string;
}

export const useLocationSearch = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [nearbyProperties, setNearbyProperties] = useState<Property[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('bnb-search-history');
    if (saved) {
      setSearchHistory(JSON.parse(saved));
    }
  }, []);

  // Save search history to localStorage
  const saveToHistory = useCallback((address: string) => {
    const newHistory = [address, ...searchHistory.filter(h => h !== address)].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem('bnb-search-history', JSON.stringify(newHistory));
  }, [searchHistory]);

  // Search for properties near the location
  const searchNearbyProperties = useCallback(async (locationData: Location) => {
    try {
      // Fetch nearby properties from API
      const response = await fetch(`/api/rooms/nearby?lat=${locationData.latitude}&lng=${locationData.longitude}&radius=50`);
      
      if (response.ok) {
        const properties = await response.json();
        setNearbyProperties(properties || []);
      } else {
        setNearbyProperties([]);
      }
    } catch (error) {
      console.error('Property search failed:', error);
      setNearbyProperties([]);
    }
  }, []);

  // Set location and search for nearby properties
  const setAndSearchLocation = useCallback(async (address: string) => {
    setIsSearching(true);
    
    try {
      let locationData: Location = { address };
      
      // Only try to geocode if we have a meaningful address
      if (address && address.trim() && address !== '') {
        try {
          // Use OpenStreetMap Nominatim for geocoding (free and reliable)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
            {
              headers: {
                'User-Agent': 'BNB-Platform/1.0'
              }
            }
          );
          
          if (response.ok) {
            const data = await response.json();
            
            if (data && data.length > 0) {
              const result = data[0];
              locationData.latitude = parseFloat(result.lat);
              locationData.longitude = parseFloat(result.lon);
              
              // Extract city and country from display_name or address components
              if (result.display_name) {
                const parts = result.display_name.split(',');
                if (parts.length >= 2) {
                  locationData.city = parts[parts.length - 3]?.trim();
                  locationData.country = parts[parts.length - 1]?.trim();
                }
              }
            }
          }
        } catch (geocodeError) {
          console.warn('Geocoding failed, using address only:', geocodeError);
          // Continue with just the address
        }
      }
      
      setLocation(locationData);
      saveToHistory(address);
      
      // Search for nearby properties
      await searchNearbyProperties(locationData);
      
    } catch (error) {
      console.error('Location search failed:', error);
      // Still set the location even if search fails
      setLocation({ address });
      saveToHistory(address);
    } finally {
      setIsSearching(false);
    }
  }, [saveToHistory, searchNearbyProperties]);

  // Get user's current location
  const getCurrentLocation = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      throw new Error('Geolocation is not supported');
    }
    
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve, 
        reject,
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
    
    const { latitude, longitude } = position.coords;
    
    // Use OpenStreetMap Nominatim for reverse geocoding
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`,
      {
        headers: {
          'User-Agent': 'BNB-Platform/1.0'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    const address = data.address ? 
      (data.address.city || data.address.town || data.address.village || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`) :
      `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    
    return {
      address: data.display_name || address,
      latitude,
      longitude,
      city: data.address?.city || data.address?.town || data.address?.village,
      country: data.address?.country
    };
  }, []);

  // Clear location
  const clearLocation = useCallback(() => {
    setLocation(null);
    setNearbyProperties([]);
  }, []);

  return {
    location,
    isSearching,
    nearbyProperties,
    searchHistory,
    setAndSearchLocation,
    getCurrentLocation,
    clearLocation
  };
};
