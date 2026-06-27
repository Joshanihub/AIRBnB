/**
 * Interactive Map Component for Mira App
 * Web-based map component with enhanced UX
 * Provides location search, autocomplete, and mapping functionality
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  MapPin, 
  Search, 
  X, 
  Navigation, 
  Filter, 
  Plus, 
  Home, 
  Star,
  ChevronDown,
  ChevronUp,
  Layers,
  Compass,
  Heart,
  Phone,
  Mail,
  ExternalLink
} from 'lucide-react';
import { MapsService } from '../../services/maps';

interface MapMarker {
  id: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title: string;
  description?: string;
  price?: number;
  rating?: number;
  image?: string;
  category?: string;
}

interface Location {
  id: string;
  name: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
  description?: string;
}

interface InteractiveMapProps {
  markers?: MapMarker[];
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  onMarkerPress?: (marker: MapMarker) => void;
  onRegionChange?: (region: any) => void;
  showUserLocation?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  markers = [],
  initialRegion = { latitude: 37.7749, longitude: -122.4194, latitudeDelta: 0.0922, longitudeDelta: 0.0421 },
  onMarkerPress,
  onRegionChange,
  showUserLocation = true,
  style = {},
  className = ''
}) => {
  const [region, setRegion] = useState(initialRegion);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Location[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite' | 'hybrid'>('standard');
  const mapRef = useRef<HTMLDivElement>(null);

  const mapsService = useMemo(() => new MapsService(), []);

  // Search for locations
  const searchLocations = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await mapsService.searchPlaces(query);
      // Transform MapSearchResult to Location format
      const transformedResults: Location[] = results.map(result => ({
        id: result.id,
        name: result.name,
        coordinate: {
          latitude: result.coordinates.lat,
          longitude: result.coordinates.lng
        },
        description: result.address
      }));
      setSearchResults(transformedResults);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    }
  }, [mapsService]);

  // Handle search input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchLocations(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchLocations]);

  // Handle marker click
  const handleMarkerClick = useCallback((marker: MapMarker) => {
    setSelectedMarker(marker);
    onMarkerPress?.(marker);
  }, [onMarkerPress]);

  // Handle region change
  const handleRegionChange = useCallback((newRegion: any) => {
    setRegion(newRegion);
    onRegionChange?.(newRegion);
  }, [onRegionChange]);

  // Get current location
  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newRegion = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421
          };
          setRegion(newRegion);
          handleRegionChange(newRegion);
        },
        (error) => {
          console.error('Location error:', error);
          alert('Unable to get your location');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
    }
  }, [handleRegionChange]);

  return (
    <div className={`relative w-full h-full ${className}`} style={style}>
      {/* Map Container */}
      <div 
        ref={mapRef}
        className="absolute inset-0 bg-gray-100 rounded-lg overflow-hidden"
        style={{
          backgroundImage: `url(https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-l-marker+ff0000(${region.longitude},${region.latitude})/${region.longitude},${region.latitude},14/800x600?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Search Bar */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-white rounded-lg shadow-lg p-3">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for a location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowSearch(true)}
              className="flex-1 outline-none text-gray-700 placeholder-gray-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
          
          {/* Search Results */}
          {showSearch && searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => {
                    const newRegion = {
                      latitude: result.coordinate.latitude,
                      longitude: result.coordinate.longitude,
                      latitudeDelta: 0.0922,
                      longitudeDelta: 0.0421
                    };
                    setRegion(newRegion);
                    handleRegionChange(newRegion);
                    setSearchQuery(result.name);
                    setShowSearch(false);
                  }}
                  className="w-full text-left p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-gray-900">{result.name}</div>
                      {result.description && (
                        <div className="text-sm text-gray-500">{result.description}</div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute right-4 top-20 z-10 flex flex-col gap-2">
        {/* Current Location */}
        {showUserLocation && (
          <button
            onClick={getCurrentLocation}
            className="bg-white rounded-lg shadow-lg p-3 hover:bg-gray-50"
            title="Current Location"
          >
            <Navigation className="w-5 h-5 text-gray-700" />
          </button>
        )}

        {/* Map Style Toggle */}
        <button
          onClick={() => {
            const styles: Array<'standard' | 'satellite' | 'hybrid'> = ['standard', 'satellite', 'hybrid'];
            const currentIndex = styles.indexOf(mapStyle);
            setMapStyle(styles[(currentIndex + 1) % styles.length]);
          }}
          className="bg-white rounded-lg shadow-lg p-3 hover:bg-gray-50"
          title="Map Style"
        >
          <Layers className="w-5 h-5 text-gray-700" />
        </button>

        {/* Zoom Controls */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={() => {
              const newRegion = {
                ...region,
                latitudeDelta: region.latitudeDelta * 0.8,
                longitudeDelta: region.longitudeDelta * 0.8
              };
              setRegion(newRegion);
              handleRegionChange(newRegion);
            }}
            className="p-3 hover:bg-gray-50 border-b border-gray-100"
            title="Zoom In"
          >
            <Plus className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={() => {
              const newRegion = {
                ...region,
                latitudeDelta: region.latitudeDelta * 1.2,
                longitudeDelta: region.longitudeDelta * 1.2
              };
              setRegion(newRegion);
              handleRegionChange(newRegion);
            }}
            className="p-3 hover:bg-gray-50"
            title="Zoom Out"
          >
            <ChevronDown className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Markers */}
      {markers.map((marker) => (
        <button
          key={marker.id}
          onClick={() => handleMarkerClick(marker)}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            left: `${((marker.coordinate.longitude - region.longitude) / region.longitudeDelta) * 100 + 50}%`,
            top: `${((region.latitude - marker.coordinate.latitude) / region.latitudeDelta) * 100 + 50}%`
          }}
        >
          <div className="relative">
            <MapPin className="w-8 h-8 text-error drop-shadow-lg" />
            {marker.price && (
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded text-xs font-bold shadow-md whitespace-nowrap">
                ${marker.price}
              </div>
            )}
          </div>
        </button>
      ))}

      {/* Selected Marker Details */}
      {selectedMarker && (
        <div className="absolute bottom-4 left-4 right-4 bg-white rounded-lg shadow-lg p-4 z-10">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{selectedMarker.title}</h3>
              {selectedMarker.description && (
                <p className="text-sm text-gray-600 mt-1">{selectedMarker.description}</p>
              )}
              <div className="flex items-center gap-4 mt-2">
                {selectedMarker.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-brand-accent fill-current" />
                    <span className="text-sm text-gray-700">{selectedMarker.rating}</span>
                  </div>
                )}
                {selectedMarker.price && (
                  <span className="text-sm font-semibold text-gray-900">${selectedMarker.price}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => setSelectedMarker(null)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;
