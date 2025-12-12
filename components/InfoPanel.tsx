
import React, { useState, useRef, useEffect } from 'react';
import { Challenge, Deal, ChallengeDifficulty } from '../types';
import { Camera, MapPin, X, Trophy, CheckCircle, Tag, AlertCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { verifyChallengeSubmission } from '../services/geminiService';

interface InfoPanelProps {
  challenges: Challenge[];
  deals: Deal[];
  selectedId: string | null;
  selectedType: 'CHALLENGE' | 'DEAL' | null;
  onCloseSelection: () => void;
  onChallengeComplete: (id: string, bonusPoints: number) => void;
  isLoading: boolean;
  onGenerate: () => void;
}

const InfoPanel: React.FC<InfoPanelProps> = ({
  challenges,
  deals,
  selectedId,
  selectedType,
  onCloseSelection,
  onChallengeComplete,
  isLoading,
  onGenerate
}) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{success: boolean, message: string} | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-open panel when a selection is made
  useEffect(() => {
    if (selectedId) {
      setIsCollapsed(false);
    }
  }, [selectedId]);

  const selectedItem = selectedType === 'CHALLENGE' 
    ? challenges.find(c => c.id === selectedId)
    : deals.find(d => d.id === selectedId);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItem || selectedType !== 'CHALLENGE') return;

    setIsVerifying(true);
    setVerificationResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await verifyChallengeSubmission(selectedItem as Challenge, base64);
      
      setVerificationResult(result);
      setIsVerifying(false);
      
      if (result.success) {
        setTimeout(() => {
            onChallengeComplete(selectedItem.id, result.bonusPoints || 0);
            setVerificationResult(null);
        }, 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const getDifficultyColor = (diff: ChallengeDifficulty) => {
    switch (diff) {
      case ChallengeDifficulty.EASY: return 'text-green-600 bg-green-50';
      case ChallengeDifficulty.MEDIUM: return 'text-amber-600 bg-amber-50';
      case ChallengeDifficulty.HARD: return 'text-red-600 bg-red-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  // If item is selected, show detail view overlay
  if (selectedItem) {
    return (
      <div className={`absolute right-4 top-4 md:top-28 bottom-24 md:bottom-4 w-[calc(100%-2rem)] md:w-full md:max-w-sm bg-white shadow-2xl rounded-[2rem] overflow-hidden flex flex-col z-[1002] transition-transform duration-300 border border-slate-100/50 ${isCollapsed ? 'translate-x-[120%]' : 'translate-x-0'}`}>
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="font-bold text-lg text-slate-800">
            {selectedType === 'CHALLENGE' ? 'Activiteit Detail' : 'Deal Detail'}
          </h2>
          <div className="flex gap-2">
            <button 
                onClick={() => setIsCollapsed(true)}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors md:hidden"
            >
                <ChevronRight size={20} />
            </button>
            <button onClick={onCloseSelection} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="mb-6">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${
               selectedType === 'CHALLENGE' ? 'bg-indigo-100 text-indigo-700' : 'bg-yellow-100 text-yellow-700'
            }`}>
              {selectedType === 'CHALLENGE' ? (selectedItem as Challenge).type : 'LIMITED TIME'}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">{selectedItem.title}</h1>
            {selectedType === 'DEAL' && (
                <p className="text-lg font-semibold text-green-600 mb-2">{(selectedItem as Deal).businessName} • {(selectedItem as Deal).discount}</p>
            )}
            <p className="text-slate-600 leading-relaxed">{selectedItem.description}</p>
          </div>

          {selectedType === 'CHALLENGE' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center space-x-2">
                  <Trophy className="text-amber-500" size={20} />
                  <span className="font-medium text-slate-700">Reward</span>
                </div>
                <span className="font-bold text-slate-900">{(selectedItem as Challenge).points} pts</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                 <div className="flex items-center space-x-2">
                  <AlertCircle className="text-slate-500" size={20} />
                  <span className="font-medium text-slate-700">Difficulty</span>
                </div>
                <span className={`px-2 py-1 rounded text-sm font-medium ${getDifficultyColor((selectedItem as Challenge).difficulty || ChallengeDifficulty.MEDIUM)}`}>
                  {(selectedItem as Challenge).difficulty || 'Medium'}
                </span>
              </div>

              {!(selectedItem as Challenge).completed ? (
                  <div className="mt-8">
                    <label className="block w-full cursor-pointer group">
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            disabled={isVerifying}
                        />
                        <div className={`
                            flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-all
                            ${isVerifying ? 'border-slate-300 bg-slate-50' : 'border-indigo-300 bg-indigo-50 group-hover:bg-indigo-100 group-hover:border-indigo-400'}
                        `}>
                            {isVerifying ? (
                                <Loader2 className="animate-spin text-indigo-600 mb-2" size={32} />
                            ) : (
                                <Camera className="text-indigo-600 mb-2" size={32} />
                            )}
                            <span className="font-semibold text-indigo-900">
                                {isVerifying ? 'Analyseren...' : 'Neem foto ter verificatie'}
                            </span>
                            <span className="text-xs text-indigo-700 mt-1">Upload bewijs van voltooiing</span>
                        </div>
                    </label>

                    {verificationResult && (
                        <div className={`mt-4 p-4 rounded-xl flex items-start space-x-3 ${verificationResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                            {verificationResult.success ? <CheckCircle className="shrink-0 mt-0.5" size={20}/> : <AlertCircle className="shrink-0 mt-0.5" size={20}/>}
                            <div>
                                <p className="font-bold">{verificationResult.success ? 'Activiteit Voltooid!' : 'Verificatie Mislukt'}</p>
                                <p className="text-sm mt-1">{verificationResult.message}</p>
                            </div>
                        </div>
                    )}
                  </div>
              ) : (
                  <div className="mt-8 p-6 bg-green-100 text-green-800 rounded-xl flex flex-col items-center text-center">
                      <div className="bg-white p-3 rounded-full mb-3 shadow-sm">
                        <CheckCircle className="text-green-600" size={32} />
                      </div>
                      <h3 className="text-xl font-bold mb-1">Missie Geslaagd!</h3>
                      <p>Je hebt {(selectedItem as Challenge).points} punten verdiend.</p>
                  </div>
              )}
            </div>
          )}
          
          {selectedType === 'DEAL' && (
              <div className="mt-6 p-4 border border-dashed border-slate-300 rounded-xl text-center bg-slate-50">
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-2">Toon deze code</p>
                  <p className="text-3xl font-mono font-bold text-slate-800 tracking-wider">GEO-{selectedItem.id.substring(0,6).toUpperCase()}</p>
                  <p className="text-xs text-slate-500 mt-2">Verloopt over {(selectedItem as Deal).expiresIn || 'Binnenkort'}</p>
              </div>
          )}
        </div>
      </div>
    );
  }

  // Dashboard / Main List View
  return (
    <>
      {/* Show Trigger when collapsed - On the right edge */}
      <div className={`absolute right-4 top-4 md:top-28 z-[1001] transition-all duration-300 ${isCollapsed ? 'translate-x-0 opacity-100' : 'translate-x-[200%] opacity-0 pointer-events-none'}`}>
          <button
            onClick={() => setIsCollapsed(false)}
            className="bg-slate-900 text-white p-3 rounded-full shadow-xl border border-slate-700 hover:bg-slate-800 active:scale-95 transition-all"
            title="Toon avonturen"
          >
            <ChevronLeft size={24} />
          </button>
      </div>

      {/* Main Panel - Positioned on the Right */}
      <div className={`absolute right-4 top-4 md:top-28 bottom-20 md:bottom-4 w-[calc(100%-2rem)] md:w-full md:max-w-sm bg-[#F5F5F7] shadow-2xl rounded-[2rem] overflow-hidden flex flex-col z-[1001] border border-white/20 transition-transform duration-300 ${isCollapsed ? 'translate-x-[120%]' : 'translate-x-0'}`}>
        
        {/* Header Section */}
        <div className="bg-[#0F172A] p-6 pb-8 relative">
             {/* Collapse Button (ChevronRight to push it right/away) */}
             <button 
                onClick={() => setIsCollapsed(true)}
                className="absolute top-4 right-2 p-2 text-slate-500 hover:text-white transition-colors"
                title="Verberg"
             >
                <ChevronRight size={20} />
             </button>

             <div className="flex justify-between items-center mb-6 mt-1">
                 {/* Gradient Bar Placeholder */}
                 <div className="w-24 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-lg opacity-90 shadow-lg shadow-cyan-900/20"></div>
                 
                 {/* Points */}
                 <div className="flex items-center gap-2 bg-slate-800/80 backdrop-blur px-4 py-1.5 rounded-full border border-slate-700/50 mr-8">
                    <Trophy size={14} className="text-yellow-400" />
                    <span className="font-bold text-white">1,250</span>
                </div>
             </div>

             {/* Scan Button */}
             <button 
                onClick={onGenerate}
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-2xl font-bold text-base shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <MapPin size={20} />}
                <span>{isLoading ? 'Scannen...' : 'Scan voor Avonturen'}</span>
            </button>
        </div>

        {/* Scrollable List Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 -mt-4 z-10">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Activiteiten</h3>
            
            {challenges.length === 0 && deals.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                    <MapPin size={48} className="mx-auto mb-4 opacity-50" />
                    <p>Geen activiteiten in de buurt.</p>
                </div>
            ) : (
                <>
                    {/* Challenges */}
                    {challenges.map(c => (
                        <div 
                            key={c.id} 
                            // In real app, clicking this would select it. 
                            className={`bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex gap-4 items-start active:scale-[0.98] transition-transform ${c.completed ? 'opacity-60 grayscale' : ''}`}
                        >
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${c.type === 'PHOTO' ? 'bg-purple-50 text-purple-500' : 'bg-blue-50 text-blue-500'}`}>
                                {c.type === 'PHOTO' ? <Camera size={24} /> : <MapPin size={24} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-extrabold text-slate-800 text-base leading-tight mb-1">{c.title}</h4>
                                <p className="text-xs text-slate-400 font-medium mb-3 line-clamp-2 leading-relaxed">{c.description}</p>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${getDifficultyColor(c.difficulty || ChallengeDifficulty.MEDIUM)}`}>
                                        {c.difficulty || 'Medium'}
                                    </span>
                                    <span className="text-xs font-bold text-slate-400">
                                        {c.points} pts
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {/* Deals */}
                    {deals.map(d => (
                         <div key={d.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex gap-4 items-start active:scale-[0.98] transition-transform">
                             <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center shrink-0">
                                 <Tag size={24} />
                             </div>
                             <div className="flex-1 min-w-0">
                                 <h4 className="font-extrabold text-slate-800 text-base leading-tight mb-1">{d.businessName || d.title}</h4>
                                 <p className="text-sm font-bold text-green-600 mb-1">{d.discount || 'Special'}</p>
                                 <p className="text-xs text-slate-400 font-medium">Geldig: {d.expiresIn || 'Beperkt'}</p>
                             </div>
                         </div>
                    ))}
                </>
            )}
        </div>
      </div>
    </>
  );
};

export default InfoPanel;
