import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Users, Calendar, Clock, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ employees: 0, leaves: 0, overtime: 0, missions: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [empRes, leaveRes, overtimeRes, missionRes] = await Promise.all([
      supabase.from('employees').select('*', { count: 'exact', head: true }),
      supabase.from('leave_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('overtime_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('official_missions').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);

    setStats({
      employees: empRes.count || 0,
      leaves: leaveRes.count || 0,
      overtime: overtimeRes.count || 0,
      missions: missionRes.count || 0,
    });
  };

  const cards = [
    { label: 'إجمالي الموظفين', value: stats.employees, icon: Users, color: 'bg-blue-500' },
    { label: 'طلبات إجازات معلقة', value: stats.leaves, icon: Calendar, color: 'bg-green-500' },
    { label: 'عمل إضافي معلق', value: stats.overtime, icon: Clock, color: 'bg-orange-500' },
    { label: 'مهمات رسمية معلقة', value: stats.missions, icon: TrendingUp, color: 'bg-purple-500' },
  ];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">لوحة التحكم</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div className={`${card.color} rounded-lg p-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-gray-600 text-sm">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
