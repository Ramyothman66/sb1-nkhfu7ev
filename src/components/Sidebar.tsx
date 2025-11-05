import { Calendar, Clock, DoorOpen, Users, CalendarCheck, AlertTriangle, Stethoscope, Briefcase, DollarSign, FileText, Gift, BarChart3, TrendingUp, LayoutDashboard, LogOut } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    { section: 'الطلبات', items: [
      { id: 'leave-request', label: 'طلب إجازة', icon: Calendar },
    ]},
  ];

  return (
    <aside className="w-64 bg-white border-l border-gray-200 h-screen overflow-y-auto shadow-sm">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-800 text-right mb-8">نظام الموارد البشرية</h1>
        {menuItems.map((section) => (
          <div key={section.section} className="mb-6">
            <div className="text-sm font-semibold text-gray-500 mb-3 text-right">{section.section}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}
