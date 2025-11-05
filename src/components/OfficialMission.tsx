import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus } from 'lucide-react';

export default function OfficialMission() {
  const [missions, setMissions] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    mission_title: '',
    destination: '',
    start_date: '',
    end_date: '',
    purpose: '',
    allowance_amount: '',
  });

  useEffect(() => {
    loadMissions();
    loadEmployees();
  }, []);

  const loadMissions = async () => {
    const { data } = await supabase
      .from('official_missions')
      .select('*, employees(full_name, employee_code)')
      .order('created_at', { ascending: false });
    if (data) setMissions(data);
  };

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, full_name, employee_code').eq('status', 'active');
    if (data) setEmployees(data);
  };

  const calculateDays = (start: string, end: string) => {
    const diff = Math.abs(new Date(end).getTime() - new Date(start).getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalDays = calculateDays(formData.start_date, formData.end_date);
    await supabase.from('official_missions').insert([{
      ...formData,
      total_days: totalDays,
      allowance_amount: parseFloat(formData.allowance_amount),
      status: 'pending'
    }]);
    loadMissions();
    resetForm();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('official_missions').update({ status }).eq('id', id);
    loadMissions();
  };

  const resetForm = () => {
    setFormData({ employee_id: '', mission_title: '', destination: '', start_date: '', end_date: '', purpose: '', allowance_amount: '' });
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>مهمة رسمية جديدة</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">المهمات الرسمية</h2>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الموظف</label>
                <select required value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right">
                  <option value="">اختر الموظف</option>
                  {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
                </select>
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">عنوان المهمة</label>
                <input type="text" required value={formData.mission_title} onChange={(e) => setFormData({ ...formData, mission_title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الوجهة</label>
                <input type="text" required value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">بدل البعثة</label>
                <input type="number" step="0.01" required value={formData.allowance_amount} onChange={(e) => setFormData({ ...formData, allowance_amount: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">تاريخ البداية</label>
                <input type="date" required value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">تاريخ النهاية</label>
                <input type="date" required value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right col-span-2">
                <label className="block text-sm font-medium mb-1">الغرض من المهمة</label>
                <textarea required value={formData.purpose} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" rows={3} />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-6 py-2 border rounded-lg">إلغاء</button>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">حفظ</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="px-3 py-2">الإجراءات</th>
              <th className="px-3 py-2">الحالة</th>
              <th className="px-3 py-2">البدل</th>
              <th className="px-3 py-2">عدد الأيام</th>
              <th className="px-3 py-2">إلى</th>
              <th className="px-3 py-2">من</th>
              <th className="px-3 py-2">الوجهة</th>
              <th className="px-3 py-2">المهمة</th>
              <th className="px-3 py-2">الموظف</th>
            </tr>
          </thead>
          <tbody>
            {missions.map((mission) => (
              <tr key={mission.id} className="border-b hover:bg-gray-50">
                <td className="px-3 py-2">
                  {mission.status === 'pending' && (
                    <div className="flex gap-1">
                      <button onClick={() => updateStatus(mission.id, 'approved')} className="px-2 py-1 text-xs bg-green-600 text-white rounded">موافقة</button>
                      <button onClick={() => updateStatus(mission.id, 'rejected')} className="px-2 py-1 text-xs bg-red-600 text-white rounded">رفض</button>
                    </div>
                  )}
                </td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-1 rounded text-xs ${mission.status === 'approved' ? 'bg-green-100 text-green-700' : mission.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {mission.status === 'approved' ? 'موافق' : mission.status === 'rejected' ? 'مرفوض' : 'معلق'}
                  </span>
                </td>
                <td className="px-3 py-2">{mission.allowance_amount} جنيه</td>
                <td className="px-3 py-2">{mission.total_days}</td>
                <td className="px-3 py-2">{mission.end_date}</td>
                <td className="px-3 py-2">{mission.start_date}</td>
                <td className="px-3 py-2">{mission.destination}</td>
                <td className="px-3 py-2">{mission.mission_title}</td>
                <td className="px-3 py-2">{mission.employees?.full_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
