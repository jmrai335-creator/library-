import React from 'react';
import { UserProfile } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  ShoppingCart, 
  Package, 
  Users, 
  Receipt, 
  BarChart3, 
  BookMarked,
  UserCheck,
  Lock,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lowStockCount: number;
  currentUser: UserProfile;
  onOpenUserSwitch: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  lowStockCount,
  currentUser,
  onOpenUserSwitch,
}) => {
  const isAdmin = currentUser.role === 'admin';

  const navItems = [
    { id: 'dashboard', label: 'Table de Bord', icon: LayoutDashboard, adminOnly: true },
    { id: 'products', label: 'Produits', icon: BookOpen, adminOnly: false },
    { id: 'sales', label: 'Ventes / Caisse', icon: ShoppingCart, adminOnly: false },
    { id: 'stock', label: 'Stock & Achats', icon: Package, badge: lowStockCount > 0 ? lowStockCount : undefined, adminOnly: true },
    { id: 'contacts', label: 'Clients & Fourn.', icon: Users, adminOnly: false },
    { id: 'expenses', label: 'Dépenses', icon: Receipt, adminOnly: true },
    { id: 'reports', label: 'Rapports', icon: BarChart3, adminOnly: true },
    { id: 'users', label: 'Caisses & Profils', icon: UserCheck, adminOnly: false },
  ];

  return (
    <aside id="app-sidebar" className="w-64 bg-[#1e293b] text-white flex flex-col h-full shrink-0 select-none">
      <div id="sidebar-header" className="p-5 border-b border-slate-700/80">
        <h1 className="text-lg font-black tracking-tight flex items-center gap-2 text-white">
          <BookMarked className="w-6 h-6 text-indigo-400 shrink-0" />
          <span className="leading-tight">LIBRAIRIE ÉDUCATION+</span>
        </h1>
      </div>

      {/* Active User Card Button */}
      <div className="p-3.5 border-b border-slate-700/60 bg-slate-900/50">
        <button
          onClick={onOpenUserSwitch}
          className="w-full bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl p-2.5 flex items-center justify-between text-left transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs ${currentUser.avatarColor}`}
            >
              {currentUser.code}
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors flex items-center gap-1">
                <span>{currentUser.name}</span>
                {isAdmin && <ShieldCheck className="w-3 h-3 text-indigo-400" />}
              </div>
              <div className="text-[10px] text-slate-400">
                {isAdmin ? 'Administrateur' : 'Caisse active'}
              </div>
            </div>
          </div>
          <span className="text-[10px] bg-slate-700 text-slate-300 font-semibold px-2 py-1 rounded group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            Changer
          </span>
        </button>
      </div>

      <nav id="sidebar-nav" className="flex-1 py-3 space-y-1 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isLocked = item.adminOnly && !isAdmin;

          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isLocked
                  ? 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : isLocked ? 'text-slate-500' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1">
                {isLocked && <Lock className="w-3 h-3 text-amber-500/80" />}
                {item.badge !== undefined && (
                  <span className="bg-red-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      <div id="sidebar-footer" className="p-3.5 border-t border-slate-700/80 text-[11px] text-slate-400 flex items-center justify-between bg-slate-900/60">
        <div>
          <span className="text-slate-300 font-medium">v2.4.0</span> • <span className="text-emerald-400 font-bold">{currentUser.code}</span>
        </div>
        <button
          onClick={onOpenUserSwitch}
          className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline"
        >
          Déconnexion
        </button>
      </div>
    </aside>
  );
};

