
import React, { useState, useMemo } from 'react';
import { Visitor, Employee, VisitStatus, Department } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getVisitorInsights } from '../services/geminiService';

interface AdminDashboardProps {
  visitors: Visitor[];
  employees: Employee[];
  departments: Department[];
  settings: any;
  onUpdateSettings: (s: any) => void;
  onAddEmployee: (emp: Employee) => void;
  onRemoveEmployee: (id: string) => void;
  onAddDepartment: (name: string) => void;
  onRemoveDepartment: (id: string) => void;
  onUpdateVisitorStatus: (id: string, status: VisitStatus) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  visitors, 
  employees, 
  departments,
  settings, 
  onUpdateSettings,
  onAddEmployee, 
  onRemoveEmployee,
  onAddDepartment,
  onRemoveDepartment,
  onUpdateVisitorStatus
}) => {
  const [tab, setTab] = useState<'ANALYTICS' | 'STAFF' | 'LOGS' | 'SETTINGS'>('ANALYTICS');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmp, setNewEmp] = useState({ name: '', email: '', department: '', role: '' });
  
  // Advanced Log Filters
  const [logSearch, setLogSearch] = useState('');
  const [logStatus, setLogStatus] = useState<string>('ALL');
  const [logHostId, setLogHostId] = useState<string>('ALL');
  const [logDateStart, setLogDateStart] = useState('');
  const [logDateEnd, setLogDateEnd] = useState('');
  
  const [newDeptName, setNewDeptName] = useState('');

  const stats = useMemo(() => {
    const total = visitors.length;
    const checkedIn = visitors.filter(v => v.status === VisitStatus.CHECKED_IN).length;
    const pending = visitors.filter(v => v.status === VisitStatus.PENDING).length;
    const today = visitors.filter(v => {
      const d = new Date(v.requestedAt);
      const now = new Date();
      return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, checkedIn, pending, today };
  }, [visitors]);

  const filteredLogs = useMemo(() => {
    return visitors.filter(v => {
      const matchesSearch = v.name.toLowerCase().includes(logSearch.toLowerCase()) || 
                           v.hostName.toLowerCase().includes(logSearch.toLowerCase());
      
      const matchesStatus = logStatus === 'ALL' || v.status === logStatus;
      const matchesHost = logHostId === 'ALL' || v.hostId === logHostId;
      
      let matchesDate = true;
      const visitorDate = new Date(v.requestedAt).getTime();
      
      if (logDateStart) {
        const start = new Date(logDateStart).getTime();
        if (visitorDate < start) matchesDate = false;
      }
      
      if (logDateEnd) {
        // Set end to end of the day
        const end = new Date(logDateEnd).setHours(23, 59, 59, 999);
        if (visitorDate > end) matchesDate = false;
      }

      return matchesSearch && matchesStatus && matchesHost && matchesDate;
    });
  }, [visitors, logSearch, logStatus, logHostId, logDateStart, logDateEnd]);

  const chartData = useMemo(() => {
    const deptVisits: Record<string, number> = {};
    visitors.forEach(v => {
      const emp = employees.find(e => e.id === v.hostId);
      const dept = emp?.department || 'Visitor Desk';
      deptVisits[dept] = (deptVisits[dept] || 0) + 1;
    });
    return Object.keys(deptVisits).map(k => ({ name: k, value: deptVisits[k] }));
  }, [visitors, employees]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const exportToCSV = () => {
    const headers = ['Name', 'Phone', 'Purpose', 'Host', 'Status', 'Check-In', 'Check-Out', 'Requested At'];
    const rows = filteredLogs.map(v => [
      v.name, 
      v.phone, 
      v.purpose.replace(/,/g, ' '), 
      v.hostName, 
      v.status, 
      v.checkInTime || 'N/A', 
      v.checkOutTime || 'N/A', 
      v.requestedAt
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `GateKeep_Filtered_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.email || !newEmp.department) return;
    onAddEmployee({ id: Date.now().toString(), ...newEmp });
    setShowAddModal(false);
    setNewEmp({ name: '', email: '', department: '', role: '' });
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const insight = await getVisitorInsights(visitors);
      setAiInsight(insight);
    } catch (err) {
      setAiInsight("Unable to process insights. Please try again later.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetFilters = () => {
    setLogSearch('');
    setLogStatus('ALL');
    setLogHostId('ALL');
    setLogDateStart('');
    setLogDateEnd('');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-wrap gap-2 md:gap-4 border-b border-slate-200 mb-6">
        {(['ANALYTICS', 'STAFF', 'LOGS', 'SETTINGS'] as const).map((t) => (
          <button 
            key={t}
            onClick={() => setTab(t)}
            className={`pb-4 px-2 font-bold text-sm transition-all border-b-2 ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {tab === 'ANALYTICS' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">Operational Dashboard</h2>
            <button 
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
            >
              <span>📥</span> Export CSV
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Registry" value={stats.total} icon="📊" color="blue" />
            <StatCard title="Active Onsite" value={stats.checkedIn} icon="🏢" color="green" />
            <StatCard title="Approval Queue" value={stats.pending} icon="⏳" color="amber" />
            <StatCard title="New Requests" value={stats.today} icon="📅" color="indigo" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Visits by Department</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{fontSize: 12}} />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg flex flex-col h-full relative overflow-hidden">
              <div className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <div className="flex justify-between items-center mb-4 relative z-10">
                <h3 className="text-xl font-bold flex items-center gap-2"><span>✨</span> AI Security Analysis</h3>
                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="px-4 py-1.5 bg-white text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-50 transition-all shadow-md active:scale-95"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Refresh AI'}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[220px] scrollbar-hide relative z-10 pr-2">
                {aiInsight ? (
                  <p className="text-blue-50 text-sm leading-relaxed whitespace-pre-wrap">{aiInsight}</p>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center border border-dashed border-white/20 rounded-xl p-8 text-center">
                    <p className="text-blue-200 text-sm">Review peak usage, security gaps, and visitor feedback patterns.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'STAFF' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Employee Directory</h3>
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all active:scale-95"
            >
              + Add Staff
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-black">Name</th>
                  <th className="px-6 py-4 font-black">Department</th>
                  <th className="px-6 py-4 font-black">Role</th>
                  <th className="px-6 py-4 text-right font-black">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{emp.name}</div>
                      <div className="text-xs text-slate-400">{emp.email}</div>
                    </td>
                    <td className="px-6 py-4"><span className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase tracking-tight">{emp.department}</span></td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{emp.role}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => onRemoveEmployee(emp.id)} className="text-red-500 hover:text-red-700 font-bold text-xs uppercase tracking-wider px-2">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'LOGS' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-800">Advanced Visitor Logs</h3>
                <div className="flex gap-2">
                  <button onClick={resetFilters} className="text-[10px] font-black uppercase text-slate-400 hover:text-blue-600 transition-colors">Reset Filters</button>
                  <button onClick={exportToCSV} className="text-[10px] font-black uppercase text-blue-600 hover:text-blue-800 transition-colors">Download Filtered Results</button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* Search */}
                <div className="relative">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Search Identity</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Name or Host..." 
                      className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" 
                      value={logSearch} 
                      onChange={e => setLogSearch(e.target.value)}
                    />
                    <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
                  </div>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Visit Status</label>
                  <select 
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-bold"
                    value={logStatus}
                    onChange={e => setLogStatus(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    {Object.values(VisitStatus).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>

                {/* Host Filter */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">Meeting Host</label>
                  <select 
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-bold"
                    value={logHostId}
                    onChange={e => setLogHostId(e.target.value)}
                  >
                    <option value="ALL">All Employees</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>

                {/* Date Start */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">From Date</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-bold"
                    value={logDateStart}
                    onChange={e => setLogDateStart(e.target.value)}
                  />
                </div>

                {/* Date End */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 block">To Date</label>
                  <input 
                    type="date" 
                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-bold"
                    value={logDateEnd}
                    onChange={e => setLogDateEnd(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-black">Visitor</th>
                  <th className="px-6 py-4 font-black">Host</th>
                  <th className="px-6 py-4 font-black">Status</th>
                  <th className="px-6 py-4 font-black">Check In/Out</th>
                  <th className="px-6 py-4 text-right font-black">Admin Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.length > 0 ? filteredLogs.map(v => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{v.name}</div>
                      <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{v.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{v.hostName}</td>
                    <td className="px-6 py-4"><StatusBadge status={v.status} /></td>
                    <td className="px-6 py-4">
                      <div className="text-[10px] text-slate-500 font-bold">IN: {v.checkInTime ? new Date(v.checkInTime).toLocaleTimeString() : '--:--'}</div>
                      <div className="text-[10px] text-slate-500 font-bold">OUT: {v.checkOutTime ? new Date(v.checkOutTime).toLocaleTimeString() : '--:--'}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select 
                        className="text-[10px] font-black uppercase bg-slate-100 border-none rounded px-2 py-1 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        value={v.status}
                        onChange={(e) => onUpdateVisitorStatus(v.id, e.target.value as VisitStatus)}
                      >
                        {Object.values(VisitStatus).map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold">
                      <div className="flex flex-col items-center">
                        <span className="text-4xl mb-2">🔎</span>
                        No logs found matching those filters.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'SETTINGS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><span>⚙️</span> General Config</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Organization Title</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-500 transition-all" 
                  value={settings.companyName} 
                  onChange={e => onUpdateSettings({...settings, companyName: e.target.value})}
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-700">Self-Service Registration</p>
                  <p className="text-xs text-slate-400">Allow visitors to register via kiosk terminal.</p>
                </div>
                <input 
                  type="checkbox" 
                  className="w-6 h-6 rounded-lg text-blue-600 focus:ring-blue-500 border-slate-300 transition-all cursor-pointer" 
                  checked={settings.allowSelfRegistration} 
                  onChange={e => onUpdateSettings({...settings, allowSelfRegistration: e.target.checked})}
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-700">Enforce Identity Checks</p>
                  <p className="text-xs text-slate-400">Strict validation of visitor ID proof.</p>
                </div>
                <input 
                  type="checkbox" 
                  className="w-6 h-6 rounded-lg text-blue-600 focus:ring-blue-500 border-slate-300 transition-all cursor-pointer" 
                  checked={settings.requireIdProof} 
                  onChange={e => onUpdateSettings({...settings, requireIdProof: e.target.checked})}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><span>🏢</span> Department Management</h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="e.g. Finance..." 
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-500" 
                  value={newDeptName} 
                  onChange={e => setNewDeptName(e.target.value)}
                />
                <button 
                  onClick={() => { if(newDeptName) onAddDepartment(newDeptName); setNewDeptName(''); }}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all active:scale-95"
                >
                  Add
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {departments.map(d => (
                  <div key={d.id} className="flex justify-between items-center py-3">
                    <span className="font-bold text-slate-700 uppercase tracking-tight text-sm">{d.name}</span>
                    <button onClick={() => onRemoveDepartment(d.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1">✕</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-slate-800 mb-6">Register Staff Member</h3>
            <form onSubmit={handleAddStaff} className="space-y-4">
              <input required className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Full Name" value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} />
              <input required type="email" className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-blue-500" placeholder="Corporate Email" value={newEmp.email} onChange={e => setNewEmp({...newEmp, email: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <select required className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none" value={newEmp.department} onChange={e => setNewEmp({...newEmp, department: e.target.value})}>
                  <option value="">Department</option>
                  {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
                <input required className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none" placeholder="Job Title" value={newEmp.role} onChange={e => setNewEmp({...newEmp, role: e.target.value})} />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-200 hover:bg-blue-700">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; icon: string; color: string }> = ({ title, value, icon, color }) => {
  const colors: any = { 
    blue: 'bg-blue-50 text-blue-600 border-blue-100', 
    green: 'bg-green-50 text-green-600 border-green-100', 
    amber: 'bg-amber-50 text-amber-600 border-amber-100', 
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100' 
  };
  return (
    <div className={`bg-white p-6 rounded-2xl shadow-sm border ${colors[color]} flex items-center gap-4 transition-transform hover:scale-[1.02]`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors[color].split(' ')[0]}`}>{icon}</div>
      <div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{title}</p>
        <p className="text-2xl font-black text-slate-800">{value}</p>
      </div>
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
  return <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tight ${styles[status]}`}>{status.replace('_', ' ')}</span>;
};

export default AdminDashboard;
