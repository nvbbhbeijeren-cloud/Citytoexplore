
import React, { useState, useEffect, useCallback } from 'react';
import GoogleMap from '../components/GoogleMap';
import InfoPanel from '../components/InfoPanel';
import ARView from '../components/ARView';
import { Challenge, Deal, Location, Flag } from '../types';
import { generateChallengesForLocation, generateDealsForLocation } from '../services/geminiService';
import { mockStore } from '../services/mockStore';
import { Map as MapIcon, Camera, CheckCircle } from 'lucide-react';

const DEFAULT_CENTER: Location = { lat: 39.4699, lng: -0.3763 }; // Valencia, Spain

interface AppProps {
    className?: string;
    style?: React.CSSProperties;
}

const Challenges: React.FC<AppProps> = ({ className, style }) => {
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [mapCenter, setMapCenter] = useState<Location>(DEFAULT_CENTER);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'CHALLENGE' | 'DEAL' | 'FLAG' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'MAP' | 'AR'>('MAP');
  const [lastCollectedFlag, setLastCollectedFlag] = useState<string | null>(null);

  useEffect(() => {
    // Initial load of content
    mockStore.getChallenges().then(setChallenges);
    mockStore.getDeals().then(setDeals);
    mockStore.getFlags().then(setFlags);

    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(newLoc);
          // Only set center on first load to avoid fighting user pan
          if (!userLocation) {
            setMapCenter(newLoc);
          }
        },
        (error) => {
          console.error("Error getting location", error);
        },
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleGenerateContent = async () => {
    const loc = userLocation || mapCenter;
    setIsLoading(true);
    try {
      // Parallel fetch
      const [newChallenges, newDeals] = await Promise.all([
        generateChallengesForLocation(loc),
        generateDealsForLocation(loc)
      ]);
      
      setChallenges(newChallenges);
      setDeals(newDeals);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkerClick = useCallback((id: string, type: 'CHALLENGE' | 'DEAL' | 'FLAG') => {
    if (type === 'FLAG') {
        // Just show simple alert/toast for flags if clicked on map, or nothing?
        // Let's select it but InfoPanel needs to handle it or we ignore it.
        // For now, let's ignore clicking flags on map to keep InfoPanel simple, 
        // OR we could show "Go to AR to collect".
        return; 
    }
    setSelectedId(id);
    setSelectedType(type);
  }, []);

  const handleCloseSelection = () => {
    setSelectedId(null);
    setSelectedType(null);
  };

  const handleChallengeComplete = (id: string, bonusPoints: number) => {
    setChallenges(prev => prev.map(c => {
        if (c.id === id) {
            return { ...c, completed: true, points: c.points + bonusPoints };
        }
        return c;
    }));
  };

  const handleFlagFound = async (flagId: string) => {
      const success = await mockStore.collectFlag(flagId);
      if (success) {
          setLastCollectedFlag(flagId);
          // Refresh flags list to update 'collected' state
          mockStore.getFlags().then(setFlags);
          
          // Clear notification after 3s
          setTimeout(() => setLastCollectedFlag(null), 3000);
      }
  };

  // Filter out collected flags for the views
  const activeFlags = flags.filter(f => !f.collected);

  return (
    <div className={`w-full h-[calc(100vh-64px)] md:h-screen relative overflow-hidden isolation-isolate bg-slate-100 ${className || ''}`} style={style}>
      
      {viewMode === 'MAP' ? (
        <GoogleMap 
            center={mapCenter}
            zoom={15}
            challenges={challenges}
            deals={deals}
            flags={activeFlags}
            onMarkerClick={handleMarkerClick}
            userLocation={userLocation}
            mapError={false}
        />
      ) : (
        <ARView 
            userLocation={userLocation}
            challenges={challenges}
            deals={deals}
            flags={activeFlags}
            onMarkerClick={handleMarkerClick}
            onFlagFound={handleFlagFound}
        />
      )}
      
      {/* View Toggle - Adjusted for desktop to sit below navbar */}
      <div className="absolute top-4 md:top-28 left-1/2 transform -translate-x-1/2 z-[500] bg-white/90 backdrop-blur-md p-1 rounded-full shadow-lg border border-slate-200 flex transition-all duration-300">
         <button 
            onClick={() => setViewMode('MAP')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${viewMode === 'MAP' ? 'bg-slate-900 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}
         >
            <MapIcon size={14} /> Kaart
         </button>
         <button 
            onClick={() => setViewMode('AR')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${viewMode === 'AR' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-indigo-600'}`}
         >
            <Camera size={14} /> Live View
         </button>
      </div>

      {/* Flag Collection Notification */}
      {lastCollectedFlag && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-[1000] animate-bounce-slow">
              <div className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border-2 border-white/20 backdrop-blur-md">
                  <div className="bg-white text-blue-600 p-1 rounded-full">
                      <CheckCircle size={20} />
                  </div>
                  <div>
                      <div className="font-black uppercase text-xs tracking-wider opacity-80">Gevonden!</div>
                      <div className="font-bold">Vlag toegevoegd aan collectie</div>
                  </div>
              </div>
          </div>
      )}

      <InfoPanel 
        challenges={challenges}
        deals={deals}
        selectedId={selectedId}
        selectedType={selectedType as any}
        onCloseSelection={handleCloseSelection}
        onChallengeComplete={handleChallengeComplete}
        isLoading={isLoading}
        onGenerate={handleGenerateContent}
      />

      {/* Floating Status Bar for User Location */}
      {!userLocation && viewMode === 'MAP' && (
        <div className="absolute top-4 md:top-28 right-4 bg-white/90 backdrop-blur p-3 rounded-lg shadow-lg text-sm text-slate-600 max-w-xs animate-pulse z-[1000] transition-all duration-300">
            <p>GPS signaal zoeken...</p>
        </div>
      )}
    </div>
  );
};

export default Challenges;
