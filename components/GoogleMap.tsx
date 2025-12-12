
import React, { useEffect, useRef } from 'react';
import { Location, Challenge, Deal, Flag } from '../types';

// Declare Leaflet global
declare const L: any;

interface MapProps {
  center: Location;
  zoom: number;
  challenges: Challenge[];
  deals: Deal[];
  flags?: Flag[];
  onMarkerClick: (id: string, type: 'CHALLENGE' | 'DEAL' | 'FLAG') => void;
  userLocation: Location | null;
  mapError: boolean;
}

const GoogleMap: React.FC<MapProps> = ({
  center,
  zoom,
  challenges,
  deals,
  flags = [],
  onMarkerClick,
  userLocation,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      // Create map
      mapInstanceRef.current = L.map(mapRef.current, {
        zoomControl: false 
      }).setView([center.lat, center.lng], zoom);

      L.control.zoom({ position: 'bottomright' }).addTo(mapInstanceRef.current);

      // Add OpenStreetMap tiles (CartoDB Voyager for a cleaner look)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapInstanceRef.current);

      // Layer group for markers to easily clear them
      markersLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }
  }, []);

  // Handle Center/Zoom updates
  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([center.lat, center.lng], zoom);
    }
  }, [center, zoom]);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    // --- Helpers for SVG Icons ---
    const createSvgIcon = (svg: string, size: [number, number], anchor: [number, number], originClass: string = 'origin-center') => {
      return L.divIcon({
        html: `<div class="transition-transform duration-200 ease-out scale-110 hover:scale-125 ${originClass} cursor-pointer drop-shadow-md" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">${svg}</div>`,
        className: '', // Remove default white box
        iconSize: size,
        iconAnchor: anchor
      });
    };

    // --- Challenge Markers ---
    challenges.forEach(challenge => {
      const color = challenge.completed ? '#10b981' : '#ef4444'; 
      const svgPath = "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z";
      
      const svg = `
        <svg width="24" height="36" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.1));">
          <path d="${svgPath}" />
        </svg>
      `;

      if (challenge.location) {
          const marker = L.marker([challenge.location.lat, challenge.location.lng], {
            icon: createSvgIcon(svg, [24, 36], [12, 36], 'origin-bottom')
          });
    
          marker.on('click', () => onMarkerClick(challenge.id, 'CHALLENGE'));
          
          marker.bindTooltip(
            `<div class="text-center">
               <div class="font-bold text-slate-900 text-sm leading-tight">${challenge.title}</div>
               <div class="text-xs text-slate-500 font-medium mt-0.5">${challenge.points} pts</div>
             </div>`, 
            { direction: 'top', offset: [0, -38], opacity: 1 }
          );
          
          markersLayerRef.current.addLayer(marker);
      }
    });

    // --- Deal Markers ---
    deals.forEach(deal => {
      const svgPath = "M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z";
      
      const svg = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#eab308" stroke="white" stroke-width="1.5" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.1));">
          <path d="${svgPath}" />
        </svg>
      `;

      if (deal.location) {
          const marker = L.marker([deal.location.lat, deal.location.lng], {
            icon: createSvgIcon(svg, [24, 24], [12, 12], 'origin-center')
          });
    
          marker.on('click', () => onMarkerClick(deal.id, 'DEAL'));
    
          marker.bindTooltip(
             `<div class="text-center">
                <div class="font-bold text-slate-900 text-sm leading-tight">${deal.businessName || deal.title}</div>
                <div class="text-xs text-green-600 font-bold mt-0.5">${deal.discount || 'Deal'}</div>
              </div>`, 
            { direction: 'top', offset: [0, -16], opacity: 1 }
          );
    
          markersLayerRef.current.addLayer(marker);
      }
    });

    // --- Flag Markers ---
    flags.forEach(flag => {
        if(flag.collected) return; // Do not show collected flags on map

        const svgPath = "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7";
        const svg = `
           <svg width="24" height="24" viewBox="0 0 24 24" fill="#3b82f6" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
             <path d="${svgPath}" />
           </svg>
        `;
        
        if (flag.location) {
            const marker = L.marker([flag.location.lat, flag.location.lng], {
                icon: createSvgIcon(svg, [24, 24], [4, 24], 'origin-bottom-left')
            });

            marker.on('click', () => onMarkerClick(flag.id, 'FLAG'));

            markersLayerRef.current.addLayer(marker);
        }
    });

    // --- User Location Marker ---
    if (userLocation) {
        const userMarker = L.circleMarker([userLocation.lat, userLocation.lng], {
            radius: 8,
            fillColor: "#3b82f6",
            color: "#ffffff",
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9,
            interactive: false 
        });
        
        const pulse = L.circleMarker([userLocation.lat, userLocation.lng], {
            radius: 16,
            fillColor: "#3b82f6",
            color: "#3b82f6",
            weight: 0,
            fillOpacity: 0.2,
            interactive: false
        });

        markersLayerRef.current.addLayer(pulse);
        markersLayerRef.current.addLayer(userMarker);
    }

  }, [challenges, deals, flags, userLocation]);

  return <div ref={mapRef} className="w-full h-full z-0" />;
};

export default GoogleMap;
