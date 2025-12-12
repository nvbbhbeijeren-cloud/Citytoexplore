
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Map, Tag, User, Sparkles } from 'lucide-react';

const Navbar: React.FC = () => {
  const location = useLocation();

  // Do not show Navbar on Login page
  if (location.pathname === '/login') {
    return null;
  }

  const isActive = (path: string) => {
    return location.pathname === path 
      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 scale-100' 
      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 scale-95';
  };

  const NavItem = ({ to, label, icon }: { to: string; label: string; icon: React.ReactNode }) => (
    <Link 
      to={to} 
      className={`relative group flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 ${isActive(to)}`}
    >
      <div className="mb-0.5 transform transition-transform duration-300 group-active:scale-90">
        {icon}
      </div>
      <span className={`text-[9px] font-bold tracking-wide transition-opacity duration-300 ${location.pathname === to ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
        {label}
      </span>
      {location.pathname === to && (
        <span className="absolute bottom-1 w-1 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-full"></span>
      )}
    </Link>
  );

  return (
    <>
      {/* Desktop Top Nav - Floating Pill */}
      <nav className="hidden md:flex fixed top-6 left-1/2 transform -translate-x-1/2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/50 dark:border-slate-700/50 shadow-lg shadow-slate-200/20 dark:shadow-black/20 px-6 py-3 rounded-full justify-between items-center z-[900] transition-all duration-300 min-w-[500px]">
        <Link to="/" className="flex items-center gap-2 pr-6 border-r border-slate-100 dark:border-slate-800">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 text-white w-8 h-8 flex items-center justify-center rounded-xl font-black shadow-lg shadow-indigo-500/20">C</div>
            <div className="font-bold text-lg tracking-tight text-slate-800 dark:text-white">City<span className="text-indigo-500">Explore</span></div>
        </Link>
        <div className="flex space-x-2">
          <Link to="/" className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${location.pathname === '/' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Home</Link>
          <Link to="/planner" className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${location.pathname === '/planner' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Planner</Link>
          <Link to="/deals" className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${location.pathname === '/deals' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Deals</Link>
          <Link to="/challenges" className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${location.pathname === '/challenges' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Activiteiten</Link>
          <Link to="/profile" className={`w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 ml-2 hover:bg-indigo-50 hover:text-indigo-600 transition-colors ${location.pathname === '/profile' ? 'ring-2 ring-indigo-500' : ''}`}>
            <User size={18} />
          </Link>
        </div>
      </nav>

      {/* Mobile Bottom Nav - Floating Island */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/20 dark:border-slate-700/50 flex justify-between items-center px-4 py-2 z-[900] shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-[2rem] transition-all duration-300">
        <NavItem 
          to="/" 
          label="Home" 
          icon={<Home size={22} strokeWidth={2.5} />} 
        />
        <NavItem 
          to="/planner" 
          label="Planner" 
          icon={<Sparkles size={22} strokeWidth={2.5} />} 
        />
         {/* Center Action Button (Placeholder for Map/Scan) */}
        <Link to="/challenges" className="relative -top-6 transform transition-transform active:scale-95">
             <div className="w-14 h-14 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-xl shadow-indigo-500/30 border-4 border-[#F2F4F8] dark:border-[#0B0F19]">
                <Map size={24} strokeWidth={2.5} />
             </div>
        </Link>
        <NavItem 
          to="/deals" 
          label="Deals" 
          icon={<Tag size={22} strokeWidth={2.5} />} 
        />
        <NavItem 
          to="/profile" 
          label="Ik" 
          icon={<User size={22} strokeWidth={2.5} />} 
        />
      </nav>
    </>
  );
};

export default Navbar;
