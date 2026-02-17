/**
 * Maps Service for Mira App
 * Integrates Mapbox and Google Maps for enhanced location search
 * Provides geolocation, autocomplete, and mapping functionality
 */

import axios from 'axios';
import React from 'react';
import { Utensils, Building, Camera, ShoppingBag, Star, Trees, Zap, Activity, CreditCard, Bus, Train, MapPin } from 'lucide-react';

// Mapbox configuration
const MAPBOX_ACCESS_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';
const MAPBOX_STYLE_URL = process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/streets-v12';

// Google Maps configuration  
const GOOGLE_PLACES_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY || '';

interface Location {
  id: string;
  name: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  description?: string;
  category?: string;
  rating?: number;
  price?: number;
  image?: string;
  tags?: string[];
  amenities?: string[];
}

interface MapSearchResult {
  id: string;
  name: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  distance?: number;
  category?: string;
  rating?: number;
  price?: number;
  image?: string;
}

interface MapsService {
  // Geolocation
  getCurrentLocation(): Promise<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  }>;
  
  // Mapbox search
  searchLocations(query: string, near?: Location): Promise<MapSearchResult[]>;
  
  // Google Places search
  searchPlaces(query: string, location?: Location): Promise<MapSearchResult[]>;
  
  // Reverse geocoding
  reverseGeocode(lat: number, lng: number): Promise<{
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
  }>;
  
  // Static maps
  getStaticMapUrl(bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  }, style?: string): string;
  
  // Distance calculation
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number;
}

// Maps service implementation
class MapsService {
  private apiClient;

  constructor() {
    this.apiClient = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN || ''}`
      }
    });
  }

  /**
   * Get current device location
   */
  async getCurrentLocation(): Promise<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy || 10
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000 // 60 seconds
        }
      );
    });
  }

  /**
   * Search locations using Mapbox
   */
  async searchLocations(query: string, near?: Location): Promise<MapSearchResult[]> {
    try {
      if (!MAPBOX_ACCESS_TOKEN) {
        throw new Error('Mapbox access token not configured');
      }

      const mapboxClient = axios.create({
        baseURL: 'https://api.mapbox.com/geocoding/v5/mapbox.places',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${MAPBOX_ACCESS_TOKEN}`
        }
      });

      // Build search request
      const searchRequest = {
        q: query,
        proximity: {
          lat: near?.coordinates?.lat || 51.5074, // Default to London
          lng: near?.coordinates?.lng || -0.1278,
        },
        country: 'gb',
        types: ['address', 'poi', 'place'],
        limit: 10,
        autocomplete: true,
        fuzzyMatch: true,
        language: 'en'
      };

      const response = await mapboxClient.get('/geocoding/v5/mapbox.places', { params: searchRequest });

      // Process Mapbox response
      const features = response.data?.features || [];
      const suggestions = response.data?.suggestions || [];

      const results: MapSearchResult[] = features.map((feature: any) => {
        const place = feature.place_name;
        const center = feature.center;
        const address = feature.place_name;
        const coordinates = feature.center;
        
        return {
          id: feature.id,
          name: place,
          address: address,
          coordinates,
          category: feature.category || 'poi',
          distance: feature.distance ? Math.round(feature.distance * 1000) / 1000 : undefined,
          rating: feature.rating ? Number(feature.rating) : undefined,
          image: feature.image ? `https://api.mapbox.com/styles/v1/mapbox/poi/${feature.id}/${feature.image}` : undefined,
          tags: feature.properties?.categories || []
        };
      });

      return results;
    } catch (error) {
      console.error('Mapbox search error:', error);
      throw error;
    }
  }

  /**
   * Search places using Google Places API
   */
  async searchPlaces(query: string, location?: Location): Promise<MapSearchResult[]> {
    try {
      if (!GOOGLE_PLACES_API_KEY) {
        throw new Error('Google Places API key not configured');
      }

      const googleRequest = {
        query,
        location: location ? `${location.coordinates.lat},${location.coordinates.lng}` : undefined,
        radius: 5000,
        types: ['establishment', 'lodging', 'tourist_attraction', 'point_of_interest'],
        fields: ['name', 'formatted_address', 'geometry', 'photos', 'rating', 'user_ratings_total', 'opening_hours'],
        language: 'en',
        region: 'gb'
      };

      const params = new URLSearchParams(googleRequest as any);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/textsearch/json?${params.toString()}`
      );

      const data = await response.json();

      const results: MapSearchResult[] = data.results?.map((place: any) => {
        const photos = place.photos?.map((photo: any) => ({
          url: photo.getUrl(),
          alt: photo.html_attributions?.[0] || place.name
        }));

        return {
          id: place.place_id,
          name: place.name,
          address: place.formatted_address,
          coordinates: {
            lat: place.geometry?.location?.lat,
            lng: place.geometry?.location?.lng
          },
          category: place.types?.[0] || 'establishment',
          rating: place.rating ? Number(place.rating) : undefined,
          image: photos[0]?.url || undefined,
          tags: place.types?.slice(0, 3).map(tag => tag),
          distance: place.distance ? Math.round(place.distance * 1000) / 1000 : undefined
        };
      });

      return results;
    } catch (error) {
      console.error('Google Places API error:', error);
      throw error;
    }
  }

  /**
   * Reverse geocode coordinates
   */
  async reverseGeocode(lat: number, lng: number): Promise<{
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
  }> {
    try {
      if (!MAPBOX_ACCESS_TOKEN) {
        throw new Error('Mapbox access token not configured');
      }

      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${MAPBOX_ACCESS_TOKEN}`
          }
        }
      );

      const data = await response.json();

      const feature = data.features?.[0];

      return {
        address: feature.place_name || '',
        city: feature.place || '',
        state: feature.context?.text || '',
        country: feature.context?.short?.country_code || '',
        postalCode: feature.context?.postcode || ''
      };
    } catch (error) {
      console.error('Mapbox reverse geocoding error:', error);
      throw error;
    }
  }

  /**
   * Generate static map image URL
   */
  getStaticMapUrl(bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  }, style?: string): string {
    const params = new URLSearchParams();
    params.set('access_token', MAPBOX_ACCESS_TOKEN);
    params.set('style', style || 'mapbox://styles/mapbox/streets-v12');
    params.set('bounds', `${bounds.north},${bounds.south},${bounds.east},${bounds.west}`);
    params.set('retina', 'png');
    params.set('auto', 'fitbounds');
    
    return `https://api.mapbox.com/styles/v1/static/map/${params.toString()}`;
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2);
    const b = Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a + b), Math.sqrt(1 - a - b));
    
    return R * c;
  }
}

/**
 * Get map bounds for a location
 */
function getMapBounds(location: Location, radiusKm: number = 5) {
  return {
    north: location.coordinates.lat + (radiusKm / 111),
    south: location.coordinates.lat - (radiusKm / 111),
    east: location.coordinates.lng + (radiusKm / (111 * Math.cos(location.coordinates.lat * Math.PI / 180))),
    west: location.coordinates.lng - (radiusKm / (111 * Math.cos(location.coordinates.lat * Math.PI / 180)))
  };
}

/**
 * Format address for display
 */
function formatAddress(address: string): string {
  return address.replace(/,\s+/g, ', ');
}

/**
 * Get category icon
 */
function getCategoryIcon(category: string): React.ReactNode {
  switch (category) {
    case 'restaurant': 
      return React.createElement(Utensils, { size: 16 });
    case 'hotel': 
      return React.createElement(Building, { size: 16 });
    case 'attraction': 
      return React.createElement(Camera, { size: 16 });
    case 'shopping': 
      return React.createElement(ShoppingBag, { size: 16 });
    case 'entertainment': 
      return React.createElement(Star, { size: 16 });
    case 'park': 
      return React.createElement(Trees, { size: 16 });
    case 'gas_station': 
      return React.createElement(Zap, { size: 16 });
    case 'pharmacy': 
      return React.createElement(Activity, { size: 16 });
    case 'bank': 
      return React.createElement(CreditCard, { size: 16 });
    case 'atm': 
      return React.createElement(CreditCard, { size: 16 });
    case 'bus_stop': 
      return React.createElement(Bus, { size: 16 });
    case 'subway_station': 
      return React.createElement(Train, { size: 16 });
    default: 
      return React.createElement(MapPin, { size: 16 });
  }
}

export { MapsService, getMapBounds, formatAddress, getCategoryIcon };
