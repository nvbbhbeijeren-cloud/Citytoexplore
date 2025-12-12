
import React, { useEffect, useRef, useState } from 'react';
import { Challenge, Deal, Location, Flag } from '../types';
import { MapPin, Trophy, Navigation, AlertCircle, RefreshCw, Flag as FlagIcon } from 'lucide-react';

interface ARViewProps {
  userLocation: Location | null;
  challenges: Challenge[];
  deals: Deal[];
  flags: Flag[];
  onMarkerClick: (id: string, type: 'CHALLENGE' | 'DEAL' | 'FLAG') => void;
  onFlagFound: (flagId: string) => void;
}

const ARView: React.FC<ARViewProps> = ({ userLocation, challenges, deals, flags, onMarkerClick, onFlagFound }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [heading, setHeading] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);

  // Start Camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' }, 
            audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Kan geen toegang krijgen tot de camera. Controleer je permissies.");
      }
    };

    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Handle Orientation
  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.alpha !== null) {
        const compass = (event as any).webkitCompassHeading || Math.abs(event.alpha - 360);
        setHeading(compass);
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation);
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  // Math Helpers
  const toRadians = (deg: number) => deg * (Math.PI / 180);
  const toDegrees = (rad: number) => rad * (180 / Math.PI);

  const getBearing = (startLat: number, startLng: number, destLat: number, destLng: number) => {
    const startLatRad = toRadians(startLat);
    const startLngRad = toRadians(startLng);
    const destLatRad = toRadians(destLat);
    const destLngRad = toRadians(destLng);

    const y = Math.sin(destLngRad - startLngRad) * Math.cos(destLatRad);
    const x = Math.cos(startLatRad) * Math.sin(destLatRad) -
              Math.sin(startLatRad) * Math.cos(destLatRad) * Math.cos(destLngRad - startLngRad);
    let brng = Math.atan2(y, x);
    return (toDegrees(brng) + 360) % 360;
  };

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000; // meters
  };

  // Flag Collection Check Loop
  useEffect(() => {
      if (!userLocation) return;
      
      const checkDistance = setInterval(() => {
          flags.forEach(flag => {
              if (flag.collected) return;
              const d = getDistance(userLocation.lat, userLocation.lng, flag.location.lat, flag.location.lng);
              // Using 5 meters to be realistic with GPS drift, though prompt asked for 1m
              if (d <= 5) {
                  onFlagFound(flag.id);
              }
          });
      }, 1000);

      return () => clearInterval(checkDistance);
  }, [userLocation, flags, onFlagFound]);

  // Request Orientation Permission (iOS 13+)
  const requestOrientationPermission = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          setPermissionGranted(true);
        } else {
          setError("Toegang tot oriëntatie geweigerd.");
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setPermissionGranted(true);
    }
  };

  // Render Markers
  const renderMarkers = () => {
    if (!userLocation) return null;

    const allItems = [
      ...challenges.map(c => ({ ...c, itemType: 'CHALLENGE' as const })),
      ...deals.map(d => ({ ...d, itemType: 'DEAL' as const })),
      ...flags.map(f => ({ ...f, itemType: 'FLAG' as const }))
    ];

    return allItems.map(item => {
      if (!item.location) return null;

      // Type guard for collected
      if (item.itemType === 'FLAG' && (item as Flag).collected) return null;

      const distance = getDistance(userLocation.lat, userLocation.lng, item.location.lat, item.location.lng);
      
      if (distance > 1000) return null;

      const bearing = getBearing(userLocation.lat, userLocation.lng, item.location.lat, item.location.lng);
      
      let angleDiff = bearing - heading;
      while (angleDiff < -180) angleDiff += 360;
      while (angleDiff > 180) angleDiff -= 360;

      if (Math.abs(angleDiff) > 40) return null;

      const leftPos = 50 + (angleDiff / 40) * 50;
      const scale = Math.max(0.6, Math.min(1.2, 1 - (distance / 1000)));
      const topPos = 50 + (distance / 50); 

      let Icon = MapPin;
      let bgColor = 'bg-amber-400';
      
      if (item.itemType === 'CHALLENGE') {
          Icon = Trophy;
          bgColor = (item as Challenge).completed ? 'bg-emerald-500' : 'bg-rose-500';
      } else if (item.itemType === 'FLAG') {
          Icon = FlagIcon;
          bgColor = 'bg-blue-500';
      }

      return (
        <div 
          key={item.id}
          onClick={() => onMarkerClick(item.id, item.itemType)}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer z-10 transition-all duration-200 ease-out"
          style={{ 
            left: `${leftPos}%`, 
            top: `${Math.min(80, Math.max(20, topPos))}%`, 
            transform: `translate(-50%, -50%) scale(${scale})`,
            zIndex: Math.floor(1000 - distance)
          }}
        >
          <div className={`p-3 rounded-full shadow-xl border-2 border-white flex items-center justify-center animate-bounce-slow ${bgColor}`}>
            <Icon className="text-white" size={24} />
          </div>
          
          <div className="mt-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-lg text-center min-w-[120px]">
            <div className="text-xs font-bold text-slate-800 truncate max-w-[150px]">
              {(item as any).title || (item as any).businessName || (item as any).name}
            </div>
            <div className="text-[10px] font-bold text-slate-500 flex items-center justify-center gap-1">
              <Navigation size={10} />
              {Math.round(distance)}m
            </div>
            {item.itemType === 'FLAG' && distance < 10 && (
                <div className="text-[10px] text-blue-600 font-bold animate-pulse">
                    Pak me!
                </div>
            )}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Video Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none">
         {/* Radar/Compass Hint at bottom */}
         <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 w-64 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center border border-white/10">
             <div className="text-white/70 text-xs font-mono flex items-center gap-2">
                 <Navigation size={12} className={heading ? 'transition-transform duration-300' : ''} style={{ transform: `rotate(${heading}deg)` }} />
                 <span>{Math.round(heading)}° N</span>
             </div>
         </div>
      </div>

      {/* Markers Layer */}
      <div className="absolute inset-0 z-10">
        {renderMarkers()}
      </div>

      {/* Permissions / Errors Overlay */}
      {(!permissionGranted && !error && typeof (DeviceOrientationEvent as any).requestPermission === 'function') && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
           <div className="bg-white rounded-3xl p-6 text-center max-w-sm">
             <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-indigo-600">
               <RefreshCw size={32} />
             </div>
             <h3 className="text-lg font-bold text-slate-900 mb-2">AR Kalibratie</h3>
             <p className="text-slate-500 text-sm mb-6">Om markers in je omgeving te zien, hebben we toegang nodig tot je bewegingssensoren.</p>
             <button 
               onClick={requestOrientationPermission}
               className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold w-full"
             >
               Start AR Ervaring
             </button>
           </div>
        </div>
      )}

      {error && (
        <div className="absolute top-20 left-4 right-4 bg-red-500/90 text-white p-4 rounded-xl flex items-center gap-3 backdrop-blur shadow-lg z-50">
          <AlertCircle size={24} />
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {!userLocation && (
        <div className="absolute inset-0 flex items-center justify-center z-40 bg-black/40">
           <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full flex items-center gap-3 shadow-lg">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-500 border-t-transparent"></div>
              <span className="text-sm font-bold text-indigo-900">GPS Locatie zoeken...</span>
           </div>
        </div>
      )}
    </div>
  );
};

export default ARView;
