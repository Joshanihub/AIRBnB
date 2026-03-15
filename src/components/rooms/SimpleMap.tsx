'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Room } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

// Import leaflet libraries dynamically
let MapContainer: any = null;
let TileLayer: any = null;
let Marker: any = null;
let Popup: any = null;
let L: any = null;

interface SimpleMapProps {
  rooms: Room[];
}

export default function SimpleMap({ rooms }: SimpleMapProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [MapComponent, setMapComponent] = useState<React.ComponentType<any> | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const loadMapLibraries = async () => {
      try {
        // Dynamically import leaflet libraries
        const [reactLeaflet, leaflet] = await Promise.all([
          import('react-leaflet'),
          import('leaflet')
        ]);

        // Set global variables
        MapContainer = reactLeaflet.MapContainer;
        TileLayer = reactLeaflet.TileLayer;
        Marker = reactLeaflet.Marker;
        Popup = reactLeaflet.Popup;
        L = leaflet;

        // Fix for default marker icon issue
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });

        // Add CSS
        if (typeof window !== 'undefined') {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }

        // Create map component
        const MapComp = () => {
          // Custom Marker Icon
          const customIcon = new L.DivIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: var(--color-brand); width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--color-white); box-shadow: 0 4px 12px rgba(0,0,0,0.3); transform: rotate(45deg);"><div style="transform: rotate(-45deg); width: 100%; text-align: center; color: var(--color-white); font-weight: bold; font-size: 14px;">A</div></div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40]
          });

          // Get coordinates for rooms
          const getCoords = (room: Room): [number, number] => {
            if (room.latitude && room.longitude) return [room.latitude, room.longitude];
            const baseLat = -3.5;
            const baseLng = 40.0;
            const latOffset = (room.id % 20 - 10) * 0.15;
            const lngOffset = (room.id % 15 - 7) * 0.25;
            return [baseLat + latOffset, baseLng + lngOffset];
          };

          const getMapCenter = (): [number, number] => {
            if (rooms.length === 0) return [-3.5, 40.0];
            const validCoords = rooms.map(room => getCoords(room));
            const avgLat = validCoords.reduce((sum, coords) => sum + coords[0], 0) / validCoords.length;
            const avgLng = validCoords.reduce((sum, coords) => sum + coords[1], 0) / validCoords.length;
            return [avgLat, avgLng];
          };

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
                  <Popup>
                    <div className="p-2 min-w-[200px] bg-bnb-dark text-bnb-cream">
                      {room.images && room.images.length > 0 && (
                        <Image
                          src={(room.images[0] as any).image_url || room.images[0] || '/placeholder-property.jpg'}
                          alt={room.name}
                          width={96}
                          height={96}
                          className="w-full h-24 object-cover rounded-xl mb-3"
                        />
                      )}
                      <h4 className="font-bold text-bnb-cream text-sm mb-1">{room.name}</h4>
                      <p className="text-bnb-accent font-bold text-xs mb-3">${room.price_per_night} {t('common.per_night')}</p>
                      <a
                        href={`/rooms/${room.id}`}
                        className="block w-full py-2 bg-bnb-accent text-bnb-cream text-center rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-bnb-accent/90 transition-colors"
                      >
                        View Details
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          );
        };

        setMapComponent(() => MapComp);
        setIsLoaded(true);
      } catch (error) {
        console.error('Failed to load map libraries:', error);
        setHasError(true);
      }
    };

    loadMapLibraries();
  }, [rooms, t]);

  if (hasError) {
    return (
      <div className="w-full h-full bg-bnb-dark/50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-bnb-silver/40 mb-4">Map unavailable</div>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-bnb-accent text-bnb-cream rounded-lg text-sm"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  if (!isLoaded || !MapComponent) {
    return (
      <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-bnb-silver/20 uppercase tracking-widest font-bold">
        Loading map...
      </div>
    );
  }

  return <MapComponent />;
}
