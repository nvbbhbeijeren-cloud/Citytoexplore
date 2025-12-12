
import React from 'react';
import { Link } from 'react-router-dom';
import { mockStore } from '../services/mockStore';
import { Sparkles, Map, Tag, ChevronRight, CloudSun, Navigation } from 'lucide-react';

const Home: React.FC = () => {
  const user = mockStore.getCurrentUser();
  const userName = user ? user.name.split(' ')[0] : 'Reiziger';

  return (
    <div className="flex flex-col min-h-screen pb-32 px-6 pt-6 md:pt-32 max-w-5xl mx-auto">
      
      {/* Header / Greeting */}
      <div className="flex justify-between items-center mb-8 mt-2">
        <div>
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
             Hoi, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">{userName}</span> 👋
           </h1>
           <p className="text-slate-400 dark:text-slate-500 font-medium text-sm mt-1">Klaar om Valencia te ontdekken?</p>
        </div>
        <Link to="/profile" className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center overflow-hidden">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'user'}`} alt="Profile" className="w-full h-full" />
        </Link>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-2 gap-4 mb-8">
          
          {/* Main Action - AI Planner */}
          <Link to="/planner" className="col-span-2 bg-slate-900 dark:bg-white rounded-[2rem] p-6 text-white dark:text-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none relative overflow-hidden group transition-transform active:scale-[0.99]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full blur-[80px] opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative z-10 flex flex-col h-full justify-between">
                  <div className="bg-white/10 dark:bg-slate-900/10 w-fit p-2 rounded-xl backdrop-blur-md mb-4">
                      <Sparkles size={24} className="text-indigo-300 dark:text-indigo-600" />
                  </div>
                  <div>
                      <h2 className="text-2xl font-bold mb-1">AI Dagplanner</h2>
                      <p className="text-slate-400 dark:text-slate-500 text-sm font-medium mb-4 max-w-[70%]">Laat AI je perfecte dag in de stad samenstellen.</p>
                      <div className="inline-flex items-center gap-2 text-sm font-bold bg-white/10 dark:bg-slate-900/10 px-4 py-2 rounded-full backdrop-blur-sm">
                          Start Planner <ChevronRight size={14} />
                      </div>
                  </div>
              </div>
          </Link>

          {/* Secondary Action - Map */}
          <Link to="/challenges" className="bg-white dark:bg-slate-800 rounded-[2rem] p-5 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between group hover:border-indigo-100 dark:hover:border-slate-600 transition-colors">
              <div className="flex justify-between items-start">
                  <div className="bg-blue-50 dark:bg-blue-500/20 p-2.5 rounded-xl text-blue-600 dark:text-blue-400">
                      <Map size={22} />
                  </div>
              </div>
              <div className="mt-4">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white">Kaart</h3>
                  <p className="text-xs text-slate-400 font-medium">12 Spots dichtbij</p>
              </div>
          </Link>

          {/* Secondary Action - Deals */}
          <Link to="/deals" className="bg-white dark:bg-slate-800 rounded-[2rem] p-5 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between group hover:border-orange-100 dark:hover:border-slate-600 transition-colors">
              <div className="flex justify-between items-start">
                  <div className="bg-orange-50 dark:bg-orange-500/20 p-2.5 rounded-xl text-orange-600 dark:text-orange-400">
                      <Tag size={22} />
                  </div>
                  <div className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">New</div>
              </div>
              <div className="mt-4">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white">Deals</h3>
                  <p className="text-xs text-slate-400 font-medium">3 Actieve coupons</p>
              </div>
          </Link>

          {/* Weather Widget (Mock) */}
          <div className="col-span-2 bg-gradient-to-r from-sky-400 to-blue-500 rounded-[2rem] p-6 text-white shadow-lg shadow-sky-200 dark:shadow-none flex items-center justify-between relative overflow-hidden">
               <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
               <div className="relative z-10">
                   <div className="flex items-center gap-2 mb-1 opacity-90">
                       <Navigation size={14} /> Valencia, ES
                   </div>
                   <div className="text-4xl font-bold">24°C</div>
                   <div className="text-sm font-medium opacity-90">Perfect weer voor een terrasje.</div>
               </div>
               <div className="relative z-10">
                   <CloudSun size={48} className="text-white drop-shadow-md" />
               </div>
          </div>
      </div>

      {/* Featured Section */}
      <div className="mt-2">
        <div className="flex justify-between items-center mb-4 px-1">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Uitgelicht</h2>
            <Link to="/profile" className="text-xs font-bold text-indigo-500 hover:text-indigo-600">Bekijk alles</Link>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-2 pr-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 group cursor-pointer hover:shadow-md transition-all">
          <div className="w-20 h-20 bg-slate-100 rounded-3xl overflow-hidden shrink-0">
             <img src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60" alt="Paella" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 py-1">
             <div className="flex items-center gap-2 mb-1">
                 <span className="bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider">Upgrade</span>
             </div>
             <h3 className="font-bold text-slate-800 dark:text-white leading-tight mb-1">Premium Stadpas</h3>
             <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1">Ontgrendel exclusieve kortingen en fast-track toegang.</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
              <ChevronRight size={18} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
