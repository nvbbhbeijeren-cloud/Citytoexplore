
import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { mockStore } from '../services/mockStore';
import { User, Flag } from '../types';
import { Trophy, MapPin, Award, Users, Crown, Settings, LogOut, Flag as FlagIcon } from 'lucide-react';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  // Initialize directly to ensure immediate check
  const [user, setUser] = useState<User | null>(mockStore.getCurrentUser());
  const [collectedFlags, setCollectedFlags] = useState<Flag[]>([]);

  useEffect(() => {
    // Double check on mount in case of updates
    const currentUser = mockStore.getCurrentUser();
    setUser(currentUser);
    
    if (currentUser) {
        mockStore.getFlags().then(allFlags => {
            setCollectedFlags(allFlags.filter(f => f.collected));
        });
    }
  }, []);

  const handleLogout = () => {
    mockStore.logout();
    navigate('/login');
  };

  // If not logged in, redirect to login page
  if (!user) {
      return <Navigate to="/login" replace />;
  }

  return (
    <div className="pb-32 bg-stone-50 dark:bg-slate-950 min-h-screen transition-colors duration-300">
      {/* Profile Header Card */}
      <div className="relative bg-white dark:bg-slate-900 pb-12 rounded-b-[3rem] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] dark:shadow-none overflow-hidden transition-colors">
          {/* Cover Background */}
          <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500">
             <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          </div>

          <div className="relative pt-24 px-6 flex flex-col items-center text-center z-10">
              {/* Avatar */}
              <div className="relative mb-4">
                  <div className="w-28 h-28 rounded-full p-1.5 bg-white dark:bg-slate-900 shadow-xl transition-colors">
                      <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-4xl font-black text-slate-300 overflow-hidden">
                         {/* Placeholder Avatar or Initials */}
                         <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="avatar" className="w-full h-full" />
                      </div>
                  </div>
                  {user.premiumStatus && (
                      <div className="absolute bottom-1 right-1 bg-gradient-to-r from-amber-300 to-orange-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white dark:border-slate-900" title="Premium Lid">
                          <Crown size={16} fill="currentColor" />
                      </div>
                  )}
              </div>

              <h1 className="text-2xl font-black text-slate-800 dark:text-white mb-1">{user.name}</h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-6">{user.email}</p>

              {/* Rank Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 dark:bg-black text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-slate-200 dark:shadow-slate-900">
                  <Trophy size={14} className="text-yellow-400" />
                  <span>Stadsverkenner Lvl. 5</span>
              </div>
          </div>
      </div>

      {/* Gamification Stats Grid */}
      <div className="px-6 -mt-8 relative z-20">
          <div className="grid grid-cols-3 gap-3">
              <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-lg shadow-indigo-100 dark:shadow-none flex flex-col items-center text-center transition-colors">
                  <div className="text-indigo-500 mb-2">
                      <Award size={24} />
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white">1.250</div>
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Punten</div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-lg shadow-indigo-100 dark:shadow-none flex flex-col items-center text-center transition-colors">
                  <div className="text-rose-500 mb-2">
                      <MapPin size={24} />
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white">12</div>
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Locaties</div>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-lg shadow-indigo-100 dark:shadow-none flex flex-col items-center text-center transition-colors">
                  <div className="text-emerald-500 mb-2">
                      <Trophy size={24} />
                  </div>
                  <div className="text-2xl font-black text-slate-800 dark:text-white">3</div>
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Activiteiten</div>
              </div>
          </div>
      </div>

      {/* Flag Collection Section */}
      <div className="px-6 mt-8">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
             <FlagIcon size={20} className="text-blue-500" />
             Mijn Vlaggen Collectie
             <span className="bg-blue-100 text-blue-600 text-[10px] px-2 py-0.5 rounded-full">{collectedFlags.length} / 20</span>
          </h3>
          
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm border border-slate-100 dark:border-slate-800 grid grid-cols-4 sm:grid-cols-5 gap-4">
              {Array.from({ length: 20 }).map((_, i) => {
                  const flag = collectedFlags.find(f => f.id === `flag_${i + 1}`);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-inner ${
                            flag 
                            ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-blue-200' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-700'
                        }`}>
                            <FlagIcon size={20} fill={flag ? "currentColor" : "none"} />
                        </div>
                        <div className="text-[9px] font-bold text-slate-400 text-center w-full truncate">
                            {flag ? `#${i + 1}` : '-'}
                        </div>
                    </div>
                  );
              })}
          </div>
          {collectedFlags.length === 0 && (
             <p className="text-center text-xs text-slate-400 mt-2 italic">Zoek vlaggen op de kaart en pak ze in AR!</p>
          )}
      </div>

      {/* Settings Sections */}
      <div className="px-6 mt-8 space-y-6">
          
          {/* Group Settings */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                      <Users size={20} />
                  </div>
                  Mijn Groep
              </h3>
              <div className="flex gap-4">
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl text-center border border-slate-100 dark:border-slate-700 transition-colors">
                      <div className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">Volwassenen</div>
                      <div className="text-2xl font-black text-slate-800 dark:text-white">{user.adults}</div>
                  </div>
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl text-center border border-slate-100 dark:border-slate-700 transition-colors">
                      <div className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">Kinderen</div>
                      <div className="text-2xl font-black text-slate-800 dark:text-white">{user.children}</div>
                  </div>
              </div>
              <button className="w-full mt-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 rounded-xl transition-colors">
                  Groep Samenstelling Wijzigen
              </button>
          </div>

          {/* Account Actions */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-2 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
              <button 
                onClick={() => navigate('/settings')}
                className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-[2rem] transition-colors group"
              >
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:shadow-sm transition-all">
                      <Settings size={20} />
                  </div>
                  <div className="flex-1 text-left">
                      <div className="font-bold text-slate-800 dark:text-white text-sm">Instellingen & Gegevens</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500">Beheer je account en privacy</div>
                  </div>
                  <div className="text-slate-300 dark:text-slate-600">→</div>
              </button>

              <div className="h-px bg-slate-50 dark:bg-slate-800 mx-4"></div>

              <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-[2rem] transition-colors group">
                  <div className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 rounded-2xl group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:shadow-sm transition-all">
                      <LogOut size={20} />
                  </div>
                  <div className="flex-1 text-left">
                      <div className="font-bold text-rose-600 dark:text-rose-400 text-sm">Uitloggen</div>
                      <div className="text-xs text-rose-300 dark:text-rose-500/70">Tot de volgende keer!</div>
                  </div>
              </button>
          </div>

          <div className="text-center text-xs text-slate-300 dark:text-slate-600 font-medium py-4">
              Versie 2.4.0 • CityExplore AI
          </div>
      </div>
    </div>
  );
};

export default Profile;
