'use client';

import mapboxgl from 'mapbox-gl';
import { useEffect, useRef } from 'react';

// Set the access token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '';

interface MapboxMapProps {
  center?: [number, number];
  zoom?: number;
  style?: string;
  className?: string;
}

export default function MapboxMap({ 
  center = [39.6682, -4.0435], // Mombasa
  zoom = 12,
  style = 'mapbox://styles/mapbox/streets-v12',
  className = ''
}: MapboxMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: style,
      center: center,
      zoom: zoom,
    });

    // Add navigation control
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Store map instance
    mapInstanceRef.current = map;

    // Cleanup
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [center, zoom, style]);

  return (
    <div 
      ref={mapRef} 
      className={`w-full h-[400px] rounded-xl ${className}`}
      style={{ borderRadius: '0.75rem' }}
    />
  );
}
