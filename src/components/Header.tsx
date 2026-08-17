import React from 'react';
import { UserProfile } from '../types';
import { Search, Plus, Calendar, ShieldCheck, UserCheck } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenNewSale: () => void;
  currentUser: UserProfile;
  onOpenUserSwitch: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenNewSale,
  currentUser,
  onOpenUserSwitch,
}) => {
  // Format current date in French format
  const today = new Date();
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  };
  const formattedDate = today.toLocaleDateString('fr-FR', options);
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  return (
    <header id="app-header" className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
      <div id="header-left" className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
        <Calendar className="w-4 h-4 text-slate-400" />
        <span className="text-slate-400 font-medium hidden sm:inline">Aujourd'hui:</span>
        <span className="font-semibold text-slate-800">{capitalizedDate}</span>
      </div>

      <div id="header-right" className="flex items-center gap-3">
        <div id="search-container" className="relative hidden md:block">
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un produit, référence..."
            className="pl-9 pr-4 py-1.5 bg-slate-100 border border-transparent rounded-lg text-xs w-56 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all placeholder:text-slate-400 font-medium"
          />
          <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400 pointer-events-none" />
          {searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1.5 text-xs text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>

        {/* User profile quick badge */}
        <button
          onClick={onOpenUserSwitch}
          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
        >
          <div
            className={`w-6 h-6 rounded-md text-white font-bold text-[10px] flex items-center justify-center shrink-0 ${currentUser.avatarColor}`}
          >
            {currentUser.code}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-tight flex items-center gap-1">
              <span>{currentUser.name}</span>
              {currentUser.role === 'admin' && <ShieldCheck className="w-3 h-3 text-indigo-600" />}
            </div>
            <div className="text-[10px] text-slate-400">
              {currentUser.role === 'admin' ? 'Admin' : 'Caisse'}
            </div>
          </div>
        </button>

        <button
          id="btn-new-sale"
          onClick={onOpenNewSale}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Vente / Caisse</span>
        </button>
      </div>
    </header>
  );
};

