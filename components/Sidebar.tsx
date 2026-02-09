
import React from 'react';
import { UserRole, AuthenticatedUser } from '../types';

interface SidebarProps {
  currentUser: AuthenticatedUser;
  onLogout: () => void;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentUser, onLogout, isOpen }) => {
  if (!isOpen) return null;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0">
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-700 rounded-[12px] flex items-center justify-center text-white text-xl font-black shadow-lg">G</div>
          <div>
            <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none">GateKeep</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <div className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dashboard Menu</div>
        
        <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-100`}>
          <span className="text-xl">
            {currentUser.role === UserRole.ADMIN ? '🛡️' : currentUser.role === UserRole.SECURITY ? '👮' : '💼'}
          </span>
          <span className="font-bold text-sm uppercase tracking-tighter">My Workspace</span>
        </div>

        {currentUser.role === UserRole.ADMIN && (
          <p className="px-4 py-2 text-[9px] text-slate-400 leading-tight">Admin access level: Full System Control Enabled.</p>
        )}
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-4">
        <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Session Identity</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-xl shadow-sm">👤</div>
            <div className="overflow-hidden">
              <p className="text-sm font-black text-slate-700 uppercase tracking-tighter truncate">{currentUser.name}</p>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{currentUser.role}</p>
            </div>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
        >
          <span>🚪</span> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
