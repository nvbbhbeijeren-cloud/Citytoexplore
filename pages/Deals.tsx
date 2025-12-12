
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockStore } from '../services/mockStore';
import { Deal, User } from '../types';
import { Search, Tag, Clock, ArrowLeft } from 'lucide-react';

const Deals: React.FC = () => {
  const navigate = useNavigate();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [validating, setValidating] = useState(false);
  const [swipeValue, setSwipeValue] = useState(0);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    mockStore.getDeals().then(setDeals);
    setUser(mockStore.getCurrentUser());
  }, []);

  const handleClaim = (deal: Deal) => {
    if (!user) {
        navigate('/login');
        return;
    }
    setSelectedDeal(deal);
  };

  const handleSwipe = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setSwipeValue(val);
    if (val >= 95 && !validating && !validated) {
      setValidating(true);
      if (selectedDeal) {
        mockStore.validateDeal(selectedDeal.id).then((success) => {
           if(success) {
               setValidated(true);
               setTimeout(() => {
                   setSelectedDeal(null);
                   setValidated(false);
                   setSwipeValue(0);
                   setValidating(false);
               }, 2000);
           } else {
               setValidating(false);
               setSwipeValue(0);
               if (!mockStore.getCurrentUser()) {
                   navigate('/login');
               }
           }
        });
      }
    }
  };

  return (
    <div className="min-h-screen pb-32 pt-6 md:pt-32 px-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/')} className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors">
              <ArrowLeft size={20} />
          </button>
          <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Lokale Deals</h1>
              <p className="text-slate-400 text-xs font-medium">Ontdek exclusieve kortingen in de buurt</p>
          </div>
      </div>

      {/* Search & Filter */}
      <div className="sticky top-6 md:top-28 z-30 bg-[#F2F4F8]/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl py-2 -mx-6 px-6 mb-4 transition-all duration-300">
          <div className="relative mb-4">
              <input 
                type="text" 
                placeholder="Zoek restaurants, musea..." 
                className="w-full bg-white dark:bg-slate-800 border-none rounded-2xl py-3.5 pl-12 pr-4 text-sm font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
             {['Alle', 'Eten & Drinken', 'Activiteiten', 'Shopping', 'Premium'].map((filter, i) => (
                 <button 
                    key={i}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                        i === 0 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' 
                        : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-700'
                    }`}
                 >
                     {filter}
                 </button>
             ))}
          </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map(deal => (
              <div key={deal.id} className="bg-white dark:bg-slate-800 rounded-[2rem] p-3 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all duration-300 group">
                  <div className="h-40 bg-slate-200 rounded-[1.5rem] relative overflow-hidden mb-4">
                      <img src={deal.imagePlaceholder} alt={deal.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      {deal.premiumOnly && (
                          <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold px-2 py-1 rounded-lg">
                              PREMIUM
                          </div>
                      )}
                  </div>
                  <div className="px-2 pb-2">
                      <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-lg text-slate-800 dark:text-white leading-tight">{deal.title}</h3>
                          <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-lg shrink-0 ml-2">
                              {deal.discountType === 'percentage' ? `-${deal.discountValue}%` : `-€${deal.discountValue}`}
                          </span>
                      </div>
                      <p className="text-slate-400 text-xs font-medium line-clamp-2 mb-4 h-8">{deal.description}</p>
                      
                      <div className="flex items-center justify-between mt-auto">
                           <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                               <Clock size={12} /> {deal.expiresIn || 'Geldig tot 24u'}
                           </div>
                           <button 
                             onClick={() => handleClaim(deal)}
                             className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity"
                           >
                               Claim Deal
                           </button>
                      </div>
                  </div>
              </div>
          ))}
      </div>

      {/* Validation Modal */}
      {selectedDeal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center pointer-events-none">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm pointer-events-auto" onClick={() => setSelectedDeal(null)}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm m-4 rounded-[2.5rem] p-6 relative z-10 animate-slide-up pointer-events-auto shadow-2xl">
              <div className="w-16 h-1 bg-slate-200 rounded-full mx-auto mb-6"></div>
              
              <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mb-4 flex items-center justify-center p-4">
                      <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${selectedDeal.id}`} className="w-full h-full opacity-80" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{selectedDeal.title}</h2>
                  <p className="text-slate-400 text-sm">Toon dit scherm aan het personeel</p>
              </div>

              {validated ? (
                 <div className="bg-green-500 text-white py-4 rounded-2xl text-center font-bold text-lg shadow-lg shadow-green-500/30 animate-pulse">
                     Succesvol Geclaimd!
                 </div>
              ) : (
                <div className="relative h-14 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden select-none">
                    <div 
                        className="absolute top-0 left-0 h-full bg-slate-900 dark:bg-white transition-all duration-75 flex items-center justify-end pr-4 opacity-20"
                        style={{ width: `${swipeValue}%` }}
                    ></div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={swipeValue} 
                        onChange={handleSwipe}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                        <span className={`text-xs font-bold uppercase tracking-widest transition-opacity duration-200 ${swipeValue > 50 ? 'opacity-0' : 'text-slate-400'}`}>
                            {validating ? 'Verwerken...' : 'Swipe om te claimen'}
                        </span>
                    </div>
                    {/* Thumb */}
                    <div 
                        className="absolute top-1 bottom-1 w-12 bg-white dark:bg-slate-300 rounded-full shadow-md z-10 pointer-events-none transition-all duration-75 flex items-center justify-center text-slate-900"
                        style={{ left: `calc(${swipeValue}% - ${swipeValue * 0.48}px + 4px)` }} 
                    >
                         <ArrowLeft className="rotate-180" size={16} />
                    </div>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Deals;
