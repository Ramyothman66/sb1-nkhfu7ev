import { useState } from 'react';
import Sidebar from './components/Sidebar';
import EmployeeManagement from './components/EmployeeManagement';
import AttendanceLog from './components/AttendanceLog';
import LeaveRequest from './components/LeaveRequest';
import PermissionRequest from './components/PermissionRequest';
import OvertimeRequest from './components/OvertimeRequest';
import EmployeeExit from './components/EmployeeExit';
import AbsenceNote from './components/AbsenceNote';
import MedicalLeave from './components/MedicalLeave';
import OfficialMission from './components/OfficialMission';
import LoanManagement from './components/LoanManagement';
import PayrollManagement from './components/PayrollManagement';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';
import BenefitsManagement from './components/BenefitsManagement';
import Analytics from './components/Analytics';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'employee-management':
        return <EmployeeManagement />;
      case 'attendance-log':
        return <AttendanceLog />;
      case 'leave-request':
        return <LeaveRequest />;
      case 'permission-request':
        return <PermissionRequest />;
      case 'overtime-request':
        return <OvertimeRequest />;
      case 'employee-exit':
        return <EmployeeExit />;
      case 'absence-note':
        return <AbsenceNote />;
      case 'medical-leave':
        return <MedicalLeave />;
      case 'official-mission':
        return <OfficialMission />;
      case 'loan-management':
        return <LoanManagement />;
      case 'payroll-management':
        return <PayrollManagement />;
      case 'reports':
        return <Reports />;
      case 'benefits-management':
        return <BenefitsManagement />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 overflow-auto">
        {renderContent()}
      </div>
    </div>
  );
}

export default App;
