
import React from 'react';
import { Visitor, VisitStatus } from '../types';

interface EmployeeDashboardProps {
  employeeId: string;
  visitors: Visitor[];
  onUpdateStatus: (id: string, status: VisitStatus) => void;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ employeeId, visitors, onUpdateStatus }) => {
  const myVisitors = visitors.filter(v => v.hostId === employeeId);
  const pendingRequests = myVisitors.filter(v => v.status === VisitStatus.PENDING);
  const otherRequests = myVisitors.filter(v => v.status !== VisitStatus.PENDING);

  return (
    <div className="space-y-8">
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span>🔔</span> Pending Approvals
          </h3>
          <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm font-bold animate-pulse">
            {pendingRequests.length} Required
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingRequests.map(visitor => (
            <div key={visitor.id} className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-l-blue-500 border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-lg text-slate-800">{visitor.name}</h4>
                  <p className="text-sm text-slate-500">Requested at {new Date(visitor.requestedAt).toLocaleTimeString()}</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-xl">
                  👋
                </div>
              </div>
              <p className="text-slate-600 text-sm mb-6 p-3 bg-slate-50 rounded-lg italic">
                "{visitor.purpose}"
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => onUpdateStatus(visitor.id, VisitStatus.APPROVED)}
                  className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-sm"
                >
                  Approve Visit
                </button>
                <button 
                  onClick={() => onUpdateStatus(visitor.id, VisitStatus.REJECTED)}
                  className="flex-1 py-3 bg-white text-red-600 border border-red-200 rounded-xl font-bold hover:bg-red-50 transition-all"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
          {pendingRequests.length === 0 && (
            <div className="col-span-full py-12 bg-white rounded-2xl border border-dashed border-slate-200 text-center text-slate-400">
              No new requests to show
            </div>
          )}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span>📜</span> History & Active Visits
        </h3>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Visitor Name</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Check-in</th>
                <th className="px-6 py-4 font-semibold">Check-out</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {otherRequests.map(v => (
                <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800">{v.name}</td>
                  <td className="px-6 py-4">
                    <StatusTag status={v.status} />
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    {v.checkInTime ? new Date(v.checkInTime).toLocaleString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    {v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

const StatusTag: React.FC<{ status: VisitStatus }> = ({ status }) => {
  const styles: Record<VisitStatus, string> = {
    [VisitStatus.PENDING]: 'bg-amber-100 text-amber-700',
    [VisitStatus.APPROVED]: 'bg-green-100 text-green-700',
    [VisitStatus.REJECTED]: 'bg-red-100 text-red-700',
    [VisitStatus.CHECKED_IN]: 'bg-blue-100 text-blue-700',
    [VisitStatus.CHECKED_OUT]: 'bg-slate-100 text-slate-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${styles[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

export default EmployeeDashboard;
