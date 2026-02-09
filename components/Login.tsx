
import React, { useState } from 'react';
import { UserRole, Employee, AuthenticatedUser } from '../types';

interface LoginProps {
  employees: Employee[];
  onLogin: (user: AuthenticatedUser) => void;
}

const Login: React.FC<LoginProps> = ({ employees, onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.ADMIN);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    let user: AuthenticatedUser;
    
    if (selectedRole === UserRole.EMPLOYEE) {
      const emp = employees.find(e => e.id === selectedEmployeeId);
      if (!emp) return alert('Please select your name from the list to continue.');
      user = { id: emp.id, name: emp.name, role: UserRole.EMPLOYEE, email: emp.email };
    } else if (selectedRole === UserRole.ADMIN) {
      user = { id: 'admin-1', name: 'System Admin', role: UserRole.ADMIN };
    } else if (selectedRole === UserRole.SECURITY) {
      user = { id: 'sec-1', name: 'Front Desk Officer', role: UserRole.SECURITY };
    } else {
      user = { id: 'visitor-kiosk', name: 'Kiosk', role: UserRole.VISITOR };
    }

    onLogin(user);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600/10 to-indigo-600/10 z-0"></div>
      
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="bg-blue-600 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl mb-4 mx-auto backdrop-blur-md">🛡️</div>
          <h1 className="text-2xl font-black uppercase tracking-tight">GateKeep Pro</h1>
          <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mt-1">Enterprise Access Terminal</p>
        </div>

        <div className="p-8">
          <div className="mb-6 text-center">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Select Your Access Role</h2>
            <p className="text-xs text-slate-500 font-medium">Choose an identity to enter the system</p>
          </div>

          <div className="flex gap-2 mb-8 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {[UserRole.ADMIN, UserRole.SECURITY, UserRole.EMPLOYEE].map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`flex-1 py-3 text-[10px] font-black uppercase tracking-tighter rounded-xl transition-all ${
                  selectedRole === role 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 scale-105' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {selectedRole === UserRole.EMPLOYEE && (
              <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Search Staff Directory</label>
                <select 
                  required
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl font-bold text-sm outline-none transition-all shadow-inner"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                >
                  <option value="">Who are you? Select Name...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} — {emp.department}</option>
                  ))}
                </select>
              </div>
            )}

            {selectedRole !== UserRole.EMPLOYEE && (
              <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-3xl animate-in fade-in duration-500">
                <p className="text-slate-400 text-xs font-bold px-4">
                  You are entering as <span className="text-blue-600 font-black">{selectedRole}</span>. 
                  No credentials required for this terminal session.
                </p>
              </div>
            )}

            <button 
              type="submit" 
              className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-blue-700 shadow-2xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-3"
            >
              Enter Workspace <span>🚀</span>
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col items-center">
             <button 
              onClick={() => onLogin({ id: 'visitor-kiosk', name: 'Kiosk', role: UserRole.VISITOR })}
              className="px-6 py-2 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-full hover:text-blue-600 hover:bg-blue-50 transition-all"
            >
              Visitor Self-Registration 🚶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
