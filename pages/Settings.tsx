import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockStore } from '../services/mockStore';
import { User } from '../types';
import { ArrowLeft, Camera, Moon, Sun, MapPin, Bell, Volume2, Save, Loader2, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [user, setUser] = useState<User | null>(mockStore.getCurrentUser());
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phoneNumber: '',
  });

  // Settings State (Mocked)
  const [settings, setSettings] = useState({
    location: true,
    notifications: true,
    sound: false,
  });

  useEffect(() => {
    if (!user) {
        navigate('/login');
        return;
    }
    setFormData({
        name: user.name || '',
        address: user.address || '',
        phoneNumber: user.phoneNumber || '',
    });
  }, [user, navigate]);

  const handleSave = () => {
      setIsLoading(true);
      setTimeout(() => {
          mockStore.updateUser({
              name: formData.name,
              address: formData.address,
              phoneNumber: formData.phoneNumber
          });
          setUser(mockStore.getCurrentUser());
          setIsLoading(false);
          setIsSaved(true);
          setTimeout(() => setIsSaved(false), 2000);
      }, 800);
  };

  const handleToggle = (key: keyof typeof settings) => {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 pb-24 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 sticky top-0 z-10 px-6 py-4 flex items-center gap-4 shadow-sm border-b border-slate-100 dark:border-slate-800 transition-colors">
          <button onClick={() => navigate('/profile')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
          </button>
          <h1 className="text-lg font-bold text-slate-800 dark:text-white">Instellingen & Gegevens</h1>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-8">
          
          {/* Section 1: Personal Data */}
          <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-[0_4px_20px_-5px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-800 transition-colors">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <span className="w-1 h-6 bg-orange-500 rounded-full"></span>
                  Persoonlijke Gegevens
              </h2>

              <div className="flex flex-col items-center mb-8">
                  <div className="relative group cursor-pointer">
                      <div className="w-24 h-24 rounded-full p-1 border-2 border-dashed border-slate-200 dark:border-slate-700 group-hover:border-orange-400 transition-colors">
                          <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                              <img 
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name || 'user'}`} 
                                alt="avatar" 
                                className="w-full h-full object-cover" 
                              />
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera className="text-white" size={20} />
                              </div>
                          </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-orange-500 text-white p-1.5 rounded-full shadow-md">
                          <Camera size={12} />
                      </div>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Tik om te wijzigen</p>
              </div>

              <div className="space-y-5">
                  <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1.5">Volledige Naam</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-3.5 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 transition-all outline-none"
                      />
                  </div>

                  <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1.5">Adres</label>
                      <input 
                        type="text" 
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-3.5 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 transition-all outline-none"
                        placeholder="Straatnaam 1, Stad"
                      />
                  </div>

                  <div>
                      <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1.5">Telefoonnummer</label>
                      <input 
                        type="tel" 
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-3.5 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-900 transition-all outline-none"
                        placeholder="06 12345678"
                      />
                  </div>

                  {/* Read Only Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 opacity-70">
                          <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Email (Vast)</label>
                          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 truncate">{user.email}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 opacity-70">
                          <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Status (Vast)</label>
                          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                              {user.premiumStatus ? <span className="text-orange-500">Premium Lid</span> : 'Standaard Lid'}
                          </div>
                      </div>
                  </div>
              </div>

              <button 
                onClick={handleSave}
                disabled={isLoading}
                className={`w-full mt-8 py-3.5 rounded-xl font-bold text-white shadow-lg shadow-indigo-100 dark:shadow-none flex items-center justify-center gap-2 transition-all transform active:scale-95 ${isSaved ? 'bg-green-500' : 'bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600'}`}
              >
                  {isLoading ? (
                      <Loader2 className="animate-spin" size={20} />
                  ) : isSaved ? (
                      <>
                        <Check size={20} />
                        Opgeslagen!
                      </>
                  ) : (
                      <>
                        <Save size={20} />
                        Wijzigingen Opslaan
                      </>
                  )}
              </button>
          </section>

          {/* Section 2: App Settings */}
          <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-[0_4px_20px_-5px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-800 transition-colors">
               <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <span className="w-1 h-6 bg-rose-500 rounded-full"></span>
                  App Instellingen
              </h2>

              <div className="space-y-1">
                  {/* Dark Mode */}
                  <div className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer" onClick={toggleTheme}>
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' : 'bg-slate-100 text-slate-500'}`}>
                              {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                          </div>
                          <div>
                              <div className="font-bold text-slate-700 dark:text-slate-200">Donkere Modus</div>
                              <div className="text-xs text-slate-400 dark:text-slate-500">Pas het uiterlijk van de app aan</div>
                          </div>
                      </div>
                      <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : ''}`}></div>
                      </div>
                  </div>

                   {/* Location */}
                   <div className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer" onClick={() => handleToggle('location')}>
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${settings.location ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                              <MapPin size={20} />
                          </div>
                          <div>
                              <div className="font-bold text-slate-700 dark:text-slate-200">Locatie Voorzieningen</div>
                              <div className="text-xs text-slate-400 dark:text-slate-500">Voor challenges en deals in de buurt</div>
                          </div>
                      </div>
                      <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${settings.location ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${settings.location ? 'translate-x-6' : ''}`}></div>
                      </div>
                  </div>

                  <div className="h-px bg-slate-50 dark:bg-slate-800 mx-4 my-2"></div>

                   {/* Notifications */}
                   <div className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer" onClick={() => handleToggle('notifications')}>
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${settings.notifications ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                              <Bell size={20} />
                          </div>
                          <div>
                              <div className="font-bold text-slate-700 dark:text-slate-200">Notificaties</div>
                              <div className="text-xs text-slate-400 dark:text-slate-500">Ontvang updates over nieuwe deals</div>
                          </div>
                      </div>
                      <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${settings.notifications ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${settings.notifications ? 'translate-x-6' : ''}`}></div>
                      </div>
                  </div>

                   {/* Sound */}
                   <div className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer" onClick={() => handleToggle('sound')}>
                      <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${settings.sound ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                              <Volume2 size={20} />
                          </div>
                          <div>
                              <div className="font-bold text-slate-700 dark:text-slate-200">Geluidseffecten</div>
                              <div className="text-xs text-slate-400 dark:text-slate-500">Speel geluiden af bij acties</div>
                          </div>
                      </div>
                      <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${settings.sound ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${settings.sound ? 'translate-x-6' : ''}`}></div>
                      </div>
                  </div>
              </div>
          </section>

          <div className="text-center text-xs text-slate-300 dark:text-slate-600 py-4">
              Account ID: {user.uid}
          </div>
      </div>
    </div>
  );
};

export default Settings;