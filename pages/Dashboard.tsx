
import React, { useEffect, useState } from 'react';
import { mockStore, MOCK_BUSINESS_USER, MOCK_USER } from '../services/mockStore';
import { Business, Deal } from '../types';

const Dashboard: React.FC = () => {
  const [user, setUser] = useState(mockStore.getCurrentUser());
  const [business, setBusiness] = useState<Business | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newDealTitle, setNewDealTitle] = useState('');

  useEffect(() => {
    // Refresh user state
    setUser(mockStore.getCurrentUser());
    
    mockStore.getMyBusiness().then(biz => {
        setBusiness(biz);
        if(biz) {
            // In a real app, query deals by business ID
            mockStore.getDeals().then(allDeals => {
                setDeals(allDeals.filter(d => d.businessID === biz.id));
            });
        }
    });
  }, [user]); // Re-run if user role toggles in another tab (simulated)

  const handleAddDeal = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!newDealTitle || !business) return;

      const newDealData: Omit<Deal, 'id'> = {
          businessID: business.id,
          title: newDealTitle,
          description: "Nieuwe promotie",
          discountType: 'percentage',
          discountValue: 10,
          premiumOnly: false,
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
          imagePlaceholder: 'https://picsum.photos/400/200'
      };

      const created = await mockStore.addDeal(newDealData);
      setDeals([created, ...deals]);
      setNewDealTitle('');
      setIsAdding(false);
  };

  if (!user || user.role !== 'business') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
        <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 mb-6">
            <div className="bg-rose-50 p-6 rounded-full inline-block text-rose-500 mb-4">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Ondernemers Portaal</h2>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">Dit dashboard is alleen toegankelijk voor geverifieerde ondernemers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:pt-32 pb-28 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-extrabold text-slate-800">Dashboard</h1>
            <p className="text-slate-500 font-medium">{business?.name}</p>
        </div>
        <div>
             <span className="bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide shadow-lg shadow-fuchsia-200">
                {business?.subscriptionLevel} Plan
            </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {[
              { label: 'Views', val: '1.2k', change: '+12%', color: 'text-blue-500' },
              { label: 'Validaties', val: '84', change: '+5%', color: 'text-green-500' },
              { label: 'Rating', val: '4.8', change: '0%', color: 'text-purple-500' },
          ].map((stat, i) => (
              <div key={i} className="bg-white p-5 rounded-3xl shadow-lg shadow-slate-100/50 border border-slate-50 flex flex-col justify-between h-32">
                  <div className="flex justify-between items-start">
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">{stat.label}</div>
                      <div className={`text-[10px] font-bold bg-slate-50 px-1.5 py-0.5 rounded ${stat.color}`}>{stat.change}</div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-800 mt-1">{stat.val}</div>
              </div>
          ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-100/50 p-6 md:p-8 border border-slate-50">
          <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">Actieve Deals</h2>
              <button 
                onClick={() => setIsAdding(!isAdding)}
                className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 transition shadow-lg shadow-slate-200"
              >
                  + Nieuwe Deal
              </button>
          </div>

          {isAdding && (
              <form onSubmit={handleAddDeal} className="bg-stone-50 p-6 rounded-2xl mb-8 border border-stone-200 animate-fade-in">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Titel van de actie</label>
                  <input 
                    type="text" 
                    value={newDealTitle} 
                    onChange={e => setNewDealTitle(e.target.value)}
                    className="w-full p-3 border border-stone-200 rounded-xl mb-4 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    placeholder="Bijv. Gratis dessert op dinsdag"
                  />
                  <div className="flex justify-end gap-3">
                      <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-slate-500 text-sm font-medium hover:bg-stone-200 rounded-lg transition">Annuleren</button>
                      <button type="submit" className="px-6 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-200">Opslaan</button>
                  </div>
              </form>
          )}

          <div className="space-y-4">
              {deals.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 bg-stone-50 rounded-2xl border-dashed border-2 border-stone-200">Je hebt nog geen actieve deals.</div>
              ) : deals.map(deal => (
                  <div key={deal.id} className="bg-stone-50 p-4 rounded-2xl border border-stone-100 flex justify-between items-center group hover:bg-white hover:shadow-md transition duration-200">
                      <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-gray-200 rounded-xl overflow-hidden shadow-sm">
                              <img src={deal.imagePlaceholder} className="w-full h-full object-cover" />
                          </div>
                          <div>
                              <h4 className="font-bold text-slate-800 text-base">{deal.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                  {deal.premiumOnly && <span className="bg-fuchsia-100 text-fuchsia-600 text-[10px] font-bold px-1.5 py-0.5 rounded">PREMIUM</span>}
                                  <span className="text-xs text-slate-500 font-medium">
                                      {deal.discountType === 'percentage' ? `${deal.discountValue}% korting` : `€${deal.discountValue} korting`}
                                  </span>
                              </div>
                          </div>
                      </div>
                      <button className="w-8 h-8 flex items-center justify-center rounded-full text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
