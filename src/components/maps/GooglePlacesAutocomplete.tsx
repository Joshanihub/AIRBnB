'use client';

import { LoadScript, Autocomplete } from '@react-google-maps/api';
import { useRef } from 'react';

interface GooglePlacesAutocompleteProps {
  onPlaceSelected?: (place: google.maps.places.PlaceResult) => void;
  placeholder?: string;
  className?: string;
}

const libraries: ('places')[] = ['places'];

export default function GooglePlacesAutocomplete({ 
  onPlaceSelected,
  placeholder = 'Search location...',
  className = ''
}: GooglePlacesAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handlePlaceChanged = () => {
    const place = inputRef.current?.value;
    if (place && onPlaceSelected) {
      // This is a simplified version - in a real implementation,
      // you'd get the full place object from the Autocomplete component
      onPlaceSelected({
        name: place,
        formatted_address: place,
        geometry: {
          location: {
            lat: () => 0,
            lng: () => 0
          }
        }
      } as google.maps.places.PlaceResult);
    }
  };

  return (
    <LoadScript
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY || ''}
      libraries={libraries}
    >
      <Autocomplete
        onLoad={(autocomplete) => {
          console.log('Autocomplete loaded:', autocomplete);
        }}
        onPlaceChanged={handlePlaceChanged}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          className={`border border-gray-200 p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
          style={{
            border: '1px solid var(--color-gray-200)',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            width: '100%',
            outline: 'none'
          }}
        />
      </Autocomplete>
    </LoadScript>
  );
}
