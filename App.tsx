
import React, { useState, useEffect, useRef } from 'react';
import { UserRole, Visitor, VisitStatus, Employee, Department, AuthenticatedUser } from './types';
import { MOCK_VISITORS, EMPLOYEES, DEPARTMENTS } from './constants';
import AdminDashboard from './components/AdminDashboard';
import SecurityDashboard from './components/SecurityDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import VisitorRegistration from './components/VisitorRegistration';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './components/Login';

interface SystemSettings {
  companyName: string;
  allowSelfRegistration: boolean;
  requireIdProof: boolean;
  autoCheckoutTime: string;
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);
  const [visitors, setVisitors] = useState<Visitor[]>(MOCK_VISITORS);
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES);
  const [departments, setDepartments] = useState<Department[]>(DEPARTMENTS);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLive, setIsLive] = useState(true);
  const [settings, setSettings] = useState<SystemSettings>({
    companyName: 'GateKeep Enterprises',
    allowSelfRegistration: true,
    requireIdProof: true,
    autoCheckoutTime: '18:00',
  });

  // Real-time synchronization channel
  const syncChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    // Initialize broadcast channel for cross-tab real-time simulation
    syncChannel.current = new BroadcastChannel('gatekeep_realtime');
    
    syncChannel.current.onmessage = (event) => {
      const { type, payload } = event.data;
      if (type === 'VISITORS_UPDATE') {
        setVisitors(payload);
        // Show a brief status indicator that we received a remote update
        setIsLive(true);
      }
    };

    return () => {
      syncChannel.current?.close();
    };
  }, []);

  // Persistence simulation
  useEffect(() => {
    const savedUser = localStorage.getItem('gatekeep_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    const savedVisitors = localStorage.getItem('gatekeep_visitors');
    if (savedVisitors) setVisitors(JSON.parse(savedVisitors));
    
    const savedEmployees = localStorage.getItem('gatekeep_employees');
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));

    const savedDepts = localStorage.getItem('gatekeep_depts');
    if (savedDepts) setDepartments(JSON.parse(savedDepts));

    const savedSettings = localStorage.getItem('gatekeep_settings');
    if (savedSettings) setSettings(JSON.parse(savedSettings));
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('gatekeep_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('gatekeep_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('gatekeep_visitors', JSON.stringify(visitors));
  }, [visitors]);

  useEffect(() => {
    localStorage.setItem('gatekeep_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('gatekeep_depts', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('gatekeep_settings', JSON.stringify(settings));
  }, [settings]);

  const handleRegisterVisitor = (newVisitor: Visitor) => {
    const updated = [newVisitor, ...visitors];
    setVisitors(updated);
    // Broadcast change
    syncChannel.current?.postMessage({ type: 'VISITORS_UPDATE', payload: updated });
  };

  const handleUpdateStatus = (visitorId: string, status: VisitStatus) => {
    const updated = visitors.map(v => {
      if (v.id === visitorId) {
        const update: Partial<Visitor> = { status };
        if (status === VisitStatus.CHECKED_IN) update.checkInTime = new Date().toISOString();
        if (status === VisitStatus.CHECKED_OUT) update.checkOutTime = new Date().toISOString();
        return { ...v, ...update };
      }
      return v;
    });
    setVisitors(updated);
    // Broadcast change to all other dashboards/tabs
    syncChannel.current?.postMessage({ type: 'VISITORS_UPDATE', payload: updated });
  };

  const handleAddEmployee = (emp: Employee) => {
    setEmployees(prev => [...prev, emp]);
  };

  const handleRemoveEmployee = (id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
  };

  const handleAddDepartment = (name: string) => {
    setDepartments(prev => [...prev, { id: Date.now().toString(), name }]);
  };

  const handleRemoveDepartment = (id: string) => {
    setDepartments(prev => prev.filter(d => d.id !== id));
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const renderContent = () => {
    if (!currentUser) {
      return <Login employees={employees} onLogin={setCurrentUser} />;
    }

    switch (currentUser.role) {
      case UserRole.ADMIN:
        return (
          <AdminDashboard 
            visitors={visitors} 
            employees={employees} 
            departments={departments}
            settings={settings}
            onUpdateSettings={setSettings}
            onAddEmployee={handleAddEmployee}
            onRemoveEmployee={handleRemoveEmployee}
            onAddDepartment={handleAddDepartment}
            onRemoveDepartment={handleRemoveDepartment}
            onUpdateVisitorStatus={handleUpdateStatus}
          />
        );
      case UserRole.SECURITY:
        return <SecurityDashboard visitors={visitors} onUpdateStatus={handleUpdateStatus} />;
      case UserRole.EMPLOYEE:
        return <EmployeeDashboard employeeId={currentUser.id} visitors={visitors} onUpdateStatus={handleUpdateStatus} />;
      case UserRole.VISITOR:
        return <VisitorRegistration onRegister={handleRegisterVisitor} employees={employees} />;
      default:
        return <Login employees={employees} onLogin={setCurrentUser} />;
    }
  };

  if (!currentUser) {
    return renderContent();
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {currentUser.role !== UserRole.VISITOR && (
        <Sidebar 
          currentUser={currentUser}
          onLogout={handleLogout}
          isOpen={isSidebarOpen}
        />
      )}
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          currentUser={currentUser}
          onLogout={handleLogout}
          companyName={settings.companyName}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isLive={isLive}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
