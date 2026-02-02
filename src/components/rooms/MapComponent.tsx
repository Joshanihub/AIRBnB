'use client';

import React, { useEffect } from 'react';
import { Room } from '@/types';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom Marker Icon for BNB Style
const customIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EB5E28; width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transform: rotate(45deg);"><div style="transform: rotate(-45deg); width: 100%; text-align: center; color: white; font-weight: bold; font-size: 14px;">A</div></div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

interface MapComponentProps {
  rooms: Room[];
}

export default function MapComponent({ rooms }: MapComponentProps) {
  // Get coordinates for rooms, with better fallbacks
  const getCoords = (room: Room): [number, number] => {
    // First try to use actual coordinates from the room
    if (room.latitude && room.longitude) {
      return [room.latitude, room.longitude];
    }
    
    // Try to extract from address if available
    if (room.address) {
      // Simple geocoding fallback - use default Kenya coastal area with slight variations
      const hash = room.name.length + room.id;
      const lat = -4.0 + (hash % 10) * 0.1;
      const lng = 39.5 + (hash % 8) * 0.2;
      return [lat, lng];
    }
    
    // Final fallback - use room ID to generate consistent coordinates
    const baseLat = -3.5;
    const baseLng = 40.0;
    const latOffset = (room.id % 20 - 10) * 0.15;
    const lngOffset = (room.id % 15 - 7) * 0.25;
    
    return [baseLat + latOffset, baseLng + lngOffset];
  };

  // Calculate map center based on available rooms
  const getMapCenter = (): [number, number] => {
    if (rooms.length === 0) return [-3.5, 40.0];
    
    const validCoords = rooms.map(room => getCoords(room));
    const avgLat = validCoords.reduce((sum, coords) => sum + coords[0], 0) / validCoords.length;
    const avgLng = validCoords.reduce((sum, coords) => sum + coords[1], 0) / validCoords.length;
    
    return [avgLat, avgLng];
  };

  useEffect(() => {
    // Add custom styles for popup
    const style = document.createElement('style');
    style.textContent = `
      .bnb-popup .leaflet-popup-content-wrapper {
        background-color: #1a1a1a;
        border-radius: 12px;
        border: 1px solid #333;
      }
      .bnb-popup .leaflet-popup-content {
        margin: 0;
        color: #ffffff;
      }
      .bnb-popup .leaflet-popup-tip {
        background-color: #1a1a1a;
      }
    `;
    document.head.appendChild(style);

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, []);

  return (
    <MapContainer
      center={getMapCenter()}
      zoom={rooms.length > 0 ? 9 : 6}
      style={{ height: '100%', width: '100%', minHeight: '600px' }}
      scrollWheelZoom={true}
      className="z-0"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />

      {rooms.map((room) => (
        <Marker
          key={room.id}
          position={getCoords(room)}
          icon={customIcon}
        >
          <Popup className="bnb-popup">
            <div className="p-2 min-w-[200px] bg-bnb-dark text-bnb-cream">
              {room.images && room.images.length > 0 && (
                <img
                  src={(room.images[0] as any).image_url || room.images[0] || '/placeholder-property.jpg'}
                  alt={room.name}
                  className="w-full h-24 object-cover rounded-xl mb-3"
                />
              )}
              <h4 className="font-bold text-bnb-cream text-sm mb-1">{room.name}</h4>
              <p className="text-bnb-accent font-bold text-xs mb-3">${room.price_per_night} / night</p>
              <Link
                href={`/rooms/${room.id}`}
                className="block w-full py-2 bg-bnb-accent text-bnb-cream text-center rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-bnb-accent/90 transition-colors"
              >
                View Details
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
