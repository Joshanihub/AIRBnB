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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Maps Integration Test</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Search Section */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Location Search</h2>
              <GooglePlacesAutocomplete
                onPlaceSelected={handlePlaceSelected}
                placeholder="Search for a location..."
              />
            </div>

            {selectedPlace && (
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-semibold text-gray-800 mb-2">Selected Place:</h3>
                <p className="text-gray-600">{selectedPlace.name}</p>
                <p className="text-gray-600">{selectedPlace.formatted_address}</p>
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">API Keys Status:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>✅ Mapbox Token: {process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ? 'Configured' : 'Missing'}</li>
                <li>✅ Google Places API: {process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY ? 'Configured' : 'Missing'}</li>
              </ul>
            </div>
          </div>

          {/* Map Section */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Interactive Map</h2>
            <MapboxMap 
              center={mapCenter}
              zoom={selectedPlace ? 15 : 12}
              className="shadow-lg"
            />
          </div>
        </div>

        {/* Maps Service Test */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Maps Service Test</h2>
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
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Get Current Location
          </button>
        </div>
      </div>
    </div>
  );
}
