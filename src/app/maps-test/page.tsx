'use client';

import { useState } from 'react';
import MapboxMap from '@/components/maps/MapboxMap';
import GooglePlacesAutocomplete from '@/components/maps/GooglePlacesAutocomplete';
import { MapsService } from '@/services/maps';

export default function MapsTestPage() {
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([39.6682, -4.0435]); // Mombasa

  const handlePlaceSelected = (place: any) => {
    setSelectedPlace(place);
    
    // Update map center if place has geometry
    if (place.geometry?.location) {
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      setMapCenter([lng, lat]);
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-bnb-cream mb-8">Maps Integration Test</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Search Section */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-bnb-cream mb-4">Location Search</h2>
              <GooglePlacesAutocomplete
                onPlaceSelected={handlePlaceSelected}
                placeholder="Search for a location..."
              />
            </div>

            {selectedPlace && (
              <div className="glass-panel p-4 rounded-xl border border-bnb-silver/10">
                <h3 className="font-semibold text-bnb-cream mb-2">Selected Place:</h3>
                <p className="text-bnb-silver/70 text-sm">{selectedPlace.name}</p>
                <p className="text-bnb-silver/60 text-sm">{selectedPlace.formatted_address}</p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <h3 className="font-semibold text-blue-300 mb-2 text-sm">API Keys Status:</h3>
              <ul className="text-xs text-blue-400 space-y-1">
                <li>✅ Mapbox Token: {process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ? 'Configured' : 'Missing'}</li>
                <li>✅ Google Places API: {process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY ? 'Configured' : 'Missing'}</li>
              </ul>
            </div>
          </div>

          {/* Map Section */}
          <div>
            <h2 className="text-xl font-semibold text-bnb-cream mb-4">Interactive Map</h2>
            <MapboxMap 
              center={mapCenter}
              zoom={selectedPlace ? 15 : 12}
              className="shadow-lg"
            />
          </div>
        </div>

        {/* Maps Service Test */}
        <div className="mt-8 glass-panel p-6 rounded-xl border border-bnb-silver/10">
          <h2 className="text-xl font-semibold text-bnb-cream mb-4">Maps Service Test</h2>
          <button 
            onClick={async () => {
              try {
                const mapsService = new MapsService();
                const location = await mapsService.getCurrentLocation();
                alert(`Current location: ${location.latitude}, ${location.longitude}`);
              } catch (error) {
                alert('Error getting location: ' + error);
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-bnb-accent text-white text-sm font-semibold hover:bg-bnb-accent/90 transition-colors"
          >
            Get Current Location
          </button>
        </div>
      </div>
    </div>
  );
}
