
import React, { useState } from 'react';
import { generateDayPlan } from '../services/geminiService';
import { PlannerResult } from '../types';
import { Sparkles, MapPin, Clock, ArrowRight, Wallet, Check } from 'lucide-react';

const Planner: React.FC = () => {
  const [preferences, setPreferences] = useState('');
  const [budget, setBudget] = useState<'low' | 'medium' | 'high'>('medium');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlannerResult | null>(null);

  const handlePlan = async () => {
    if (!preferences.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const plan = await generateDayPlan(preferences, budget, 2, 1);
      setResult(plan);
    } catch (e) {
      console.error(e);
      alert("Er ging iets mis met het genereren van de planning.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-32 pt-20 md:pt-32 px-6 max-w-3xl mx-auto">
      
      {/* Introduction */}
      <div className="mb-10 animate-fade-in">
        <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4">
            <Sparkles size={24} />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Jouw AI Reisagent</h1>
        <p className="text-slate-500 text-lg leading-relaxed">
           Vertel me waar je zin in hebt, en ik creëer de perfecte dagplanning binnen enkele seconden.
        </p>
      </div>

      {/* Interaction Area */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl shadow-slate-200/50 dark:shadow-none border border-white/50 dark:border-slate-800 overflow-hidden mb-8 animate-slide-up">
         <div className="p-6">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Waar heb je zin in?</label>
            <textarea 
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 text-lg font-medium text-slate-800 dark:text-white placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 resize-none transition-all"
                rows={4}
                placeholder="Bijv: Een rustige ochtend met koffie, 's middags cultuur snuiven en 's avonds tapas eten..."
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
            />
         </div>
         
         <div className="px-6 pb-6">
             <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Budget</label>
             <div className="grid grid-cols-3 gap-3">
                 {(['low', 'medium', 'high'] as const).map((b) => (
                     <button
                        key={b}
                        onClick={() => setBudget(b)}
                        className={`py-3 rounded-xl text-sm font-bold border transition-all ${
                            budget === b 
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-lg transform scale-[1.02]' 
                            : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                     >
                         {b === 'low' && '€ Budget'}
                         {b === 'medium' && '€€ Normaal'}
                         {b === 'high' && '€€€ Luxe'}
                     </button>
                 ))}
             </div>
         </div>

         <div className="p-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
             <button
                onClick={handlePlan}
                disabled={loading || !preferences}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-[2rem] font-bold text-lg shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
             >
                 {loading ? 'Aan het denken...' : <>Genereer Planning <ArrowRight size={20}/></>}
             </button>
         </div>
      </div>

      {/* Results */}
      {result && (
          <div className="space-y-6 animate-fade-in">
              <div className="bg-indigo-50 dark:bg-indigo-500/10 p-6 rounded-[2rem] border border-indigo-100 dark:border-indigo-500/20 text-indigo-900 dark:text-indigo-200 text-center font-medium leading-relaxed italic">
                  "{result.summary}"
              </div>

              <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-4 pl-8 space-y-10 py-4">
                  {result.itinerary.map((item, idx) => (
                      <div key={idx} className="relative group">
                          <div className="absolute -left-[39px] top-1 w-5 h-5 rounded-full border-4 border-white dark:border-slate-950 bg-indigo-500 shadow-sm"></div>
                          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all">
                              <div className="flex justify-between items-start mb-2">
                                  <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-1 rounded-lg">
                                      <Clock size={12} /> {item.time}
                                  </div>
                                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">€{item.costEstimate}</div>
                              </div>
                              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">{item.activity}</h3>
                              <div className="flex items-center text-slate-400 text-xs font-medium gap-1">
                                  <MapPin size={12} /> {item.location}
                              </div>
                          </div>
                      </div>
                  ))}
              </div>

              {/* Total Cost Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500 rounded-full blur-[60px] opacity-20"></div>
                   <div className="relative z-10 flex justify-between items-center">
                       <div>
                           <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Totaal Geschat</div>
                           <div className="text-3xl font-black">€{result.totalCostNormal}</div>
                           <div className="text-emerald-400 text-xs font-bold mt-1 flex items-center gap-1">
                               <Check size={12} /> €{result.totalCostPremium} met Premium
                           </div>
                       </div>
                       <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                           <Wallet size={24} className="text-white" />
                       </div>
                   </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Planner;
