'use client';

import React from 'react';
import { Room } from '@/types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Link from 'next/link';

// Custom Marker Icon for BNB Style
const customIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #EB5E28; width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-center; border: 2px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transform: rotate(45deg);"><div style="transform: rotate(-45deg); width: 100%; text-align: center; color: white; font-weight: bold; font-size: 14px;">A</div></div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

interface WebMapViewProps {
  rooms: Room[];
}

export default function WebMapView({ rooms }: WebMapViewProps) {
  // Mock coordinates if not present in mock data for demo
  const getCoords = (room: Room): [number, number] => {
    if (room.latitude && room.longitude) return [room.latitude, room.longitude];
    // Fallback coordinates spread around a central point (Coastal area)
    const mockCoords: Record<number, [number, number]> = {
      1: [-4.0435, 39.6682], // Mombasa
      2: [-3.2234, 40.1278], // Malindi
      3: [-2.2736, 40.9006], // Lamu
    };
    return mockCoords[room.id] || [-1.2864, 36.8172];
  };

  return (
    <MapContainer
      center={[-3.5, 40.0]}
      zoom={8}
      style={{ height: '100%', width: '100%' }}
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
            <div className="p-2 min-w-[200px]">
              {room.images && room.images[0] && (
                <img
                  src={room.images[0]}
                  alt={room.name}
                  className="w-full h-24 object-cover rounded-xl mb-3"
                />
              )}
              <h4 className="font-bold text-bnb-dark text-sm mb-1">{room.name}</h4>
              <p className="text-bnb-accent font-bold text-xs mb-3">${room.price_per_night} / night</p>
              <Link
                href={`/rooms/${room.id}`}
                className="block w-full py-2 bg-bnb-dark text-bnb-cream text-center rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-bnb-accent transition-colors"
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
