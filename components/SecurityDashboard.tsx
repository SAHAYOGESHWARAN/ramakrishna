
import React, { useState } from 'react';
import { Visitor, VisitStatus } from '../types';

interface SecurityDashboardProps {
  visitors: Visitor[];
  onUpdateStatus: (id: string, status: VisitStatus) => void;
}

const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ visitors, onUpdateStatus }) => {
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPass, setSelectedPass] = useState<Visitor | null>(null);
  const [verifiedIds, setVerifiedIds] = useState<Set<string>>(new Set());

  const toggleVerify = (id: string) => {
    const next = new Set(verifiedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setVerifiedIds(next);
  };

  const filteredVisitors = visitors.filter(v => {
    const matchesFilter = filter === 'ALL' || (filter === 'ACTIVE' && v.status === VisitStatus.CHECKED_IN) || (filter === 'PENDING' && v.status === VisitStatus.PENDING);
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || v.phone.includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          {(['ALL', 'ACTIVE', 'PENDING'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === f ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-80">
          <input type="text" placeholder="Search visitors..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredVisitors.map(visitor => (
          <div key={visitor.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-200">
                    {visitor.photoUrl ? (
                      <img src={visitor.photoUrl} alt={visitor.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl text-slate-300">👤</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg leading-tight">{visitor.name}</h4>
                    <p className="text-sm text-slate-500 font-medium">{visitor.phone}</p>
                  </div>
                </div>
                <StatusBadge status={visitor.status} />
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 mb-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[10px] font-black uppercase text-slate-400">ID Reference</span>
                  <span className="text-xs font-bold text-slate-700">{visitor.idProof}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-black uppercase text-slate-400">Meeting Host</span>
                  <span className="text-xs font-bold text-slate-700">{visitor.hostName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-6 px-1">
                <input 
                  type="checkbox" 
                  id={`verify-${visitor.id}`} 
                  className="w-4 h-4 text-blue-600 rounded" 
                  checked={verifiedIds.has(visitor.id)}
                  onChange={() => toggleVerify(visitor.id)}
                />
                <label htmlFor={`verify-${visitor.id}`} className="text-xs font-bold text-slate-500">ID Verified Physically</label>
              </div>

              <div className="flex gap-2">
                {visitor.status === VisitStatus.APPROVED && (
                  <button 
                    disabled={!verifiedIds.has(visitor.id)}
                    onClick={() => onUpdateStatus(visitor.id, VisitStatus.CHECKED_IN)} 
                    className={`flex-1 py-3 rounded-xl font-bold transition-all shadow-lg ${verifiedIds.has(visitor.id) ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                  >
                    Check In
                  </button>
                )}
                {visitor.status === VisitStatus.CHECKED_IN && (
                  <>
                    <button onClick={() => setSelectedPass(visitor)} className="flex-1 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition-all">Pass</button>
                    <button onClick={() => onUpdateStatus(visitor.id, VisitStatus.CHECKED_OUT)} className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-all">Check Out</button>
                  </>
                )}
                {visitor.status === VisitStatus.PENDING && (
                  <div className="flex-1 text-center py-3 bg-amber-50 text-amber-600 rounded-xl text-xs font-black uppercase tracking-widest animate-pulse">Pending Host Action</div>
                )}
                {visitor.status === VisitStatus.CHECKED_OUT && (
                  <div className="flex-1 text-center py-3 bg-slate-100 text-slate-400 rounded-xl text-xs font-black uppercase italic">Session Closed</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedPass && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-blue-600 p-8 text-center text-white relative overflow-hidden">
              <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <h2 className="text-2xl font-black uppercase tracking-widest mb-1">Entry Pass</h2>
              <p className="text-blue-100 text-[10px] font-black opacity-80 tracking-widest uppercase">Validated & Authorized</p>
            </div>
            <div className="p-10 flex flex-col items-center">
              <div className="w-32 h-32 bg-white rounded-[2rem] border-4 border-blue-600 shadow-xl mb-6 overflow-hidden">
                {selectedPass.photoUrl ? (
                  <img src={selectedPass.photoUrl} alt="Pass" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex items-center justify-center text-5xl">👤</div>
                )}
              </div>
              <h3 className="text-2xl font-black text-slate-800 text-center mb-1">{selectedPass.name}</h3>
              <p className="text-slate-500 font-bold text-sm mb-6">{selectedPass.phone}</p>
              
              <div className="w-full grid grid-cols-2 gap-4 border-y border-slate-100 py-4 mb-6">
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Host Member</p>
                  <p className="text-xs font-bold text-slate-800">{selectedPass.hostName}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Reference ID</p>
                  <p className="text-xs font-bold text-slate-800">{selectedPass.idProof.split('-')[0]}</p>
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button onClick={() => setSelectedPass(null)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black hover:bg-slate-200 transition-all uppercase text-xs tracking-widest">Close</button>
                <button onClick={() => window.print()} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all uppercase text-xs tracking-widest">Print</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: VisitStatus }> = ({ status }) => {
  const styles: Record<VisitStatus, string> = {
    [VisitStatus.PENDING]: 'bg-amber-100 text-amber-700',
    [VisitStatus.APPROVED]: 'bg-green-100 text-green-700',
    [VisitStatus.REJECTED]: 'bg-red-100 text-red-700',
    [VisitStatus.CHECKED_IN]: 'bg-blue-100 text-blue-700',
    [VisitStatus.CHECKED_OUT]: 'bg-slate-100 text-slate-700',
  };
  return <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${styles[status]}`}>{status.replace('_', ' ')}</span>;
};

export default SecurityDashboard;
