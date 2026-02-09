
import React from 'react';
import { UserRole, AuthenticatedUser } from '../types';

interface HeaderProps {
  currentUser: AuthenticatedUser;
  onLogout: () => void;
  companyName: string;
  toggleSidebar: () => void;
  isLive?: boolean;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout, companyName, toggleSidebar, isLive }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 hover:bg-slate-100 rounded-lg md:hidden"
        >
          ☰
        </button>
        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
          <h2 className="text-sm md:text-lg font-black text-slate-800 uppercase tracking-tighter">
            {companyName}
          </h2>
          <div className="h-4 w-[1px] bg-slate-200 hidden md:block"></div>
          <div className="flex items-center gap-2">
            <p className="text-[10px] md:text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase">
               {currentUser.role === UserRole.VISITOR ? 'Self-Registration Kiosk' : `${currentUser.role} Control Panel`}
            </p>
            {isLive && currentUser.role !== UserRole.VISITOR && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-green-100 bg-green-50 animate-in fade-in zoom-in duration-500">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                <span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Live Sync</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {currentUser.role === UserRole.VISITOR ? (
          <button 
            onClick={onLogout}
            className="px-4 py-2 bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-200 transition-all"
          >
            Exit Kiosk
          </button>
        ) : (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-black text-slate-700 uppercase tracking-tighter">{currentUser.name}</span>
              <span className="text-[10px] text-slate-400 font-bold">{currentUser.email || 'GateKeep Staff'}</span>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all md:hidden"
              title="Logout"
            >
              🚪
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
