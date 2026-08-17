import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer id="app-footer" className="bg-slate-50 border-t border-slate-200 h-10 flex items-center px-6 justify-between text-[10px] text-slate-400 shrink-0 select-none">
      <div id="footer-status" className="flex items-center gap-4 uppercase font-bold tracking-widest">
        <span>Système: Opérationnel</span>
        <span className="text-emerald-600 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
          Sync OK
        </span>
      </div>
      <div id="footer-architecture" className="font-mono">
        Architecture Persistence LocalStorage / Engine v2.4.0
      </div>
    </footer>
  );
};
