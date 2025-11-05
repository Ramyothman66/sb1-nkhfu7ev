import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus } from 'lucide-react';

export default function AttendanceLog() {
  const [records, setRecords] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    attendance_date: new Date().toISOString().split('T')[0],
    check_in_time: '',
    check_out_time: '',
    status: 'present',
    notes: '',
  });

  useEffect(() => {
    loadRecords();
    loadEmployees();
  }, []);

  const loadRecords = async () => {
    const { data } = await supabase.from('attendance_log').select('*, employees(full_name)').order('attendance_date', { ascending: false });
    if (data) setRecords(data);
  };

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, full_name').eq('status', 'active');
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('attendance_log').insert([{ ...formData, total_hours: 8 }]);
    loadRecords();
    resetForm();
  };

  const resetForm = () => {
    setFormData({ employee_id: '', attendance_date: new Date().toISOString().split('T')[0], check_in_time: '', check_out_time: '', status: 'present', notes: '' });
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>تسجيل حضور</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">الحضور والانصراف</h2>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <select required value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })} className="col-span-2 px-3 py-2 border rounded-lg">
              <option value="">اختر الموظف</option>
              {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
            </select>
            <input type="date" required value={formData.attendance_date} onChange={(e) => setFormData({ ...formData, attendance_date: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <input type="time" required value={formData.check_in_time} onChange={(e) => setFormData({ ...formData, check_in_time: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <button type="submit" className="col-span-2 px-6 py-2 bg-blue-600 text-white rounded-lg">حفظ</button>
            <button type="button" onClick={resetForm} className="col-span-2 px-6 py-2 border rounded-lg">إلغاء</button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-gray-50"><th className="px-3 py-2">التاريخ</th><th className="px-3 py-2">وقت الحضور</th><th className="px-3 py-2">الموظف</th></tr>
          </thead>
          <tbody>
            {records.map((r) => <tr key={r.id} className="border-b hover:bg-gray-50"><td className="px-3 py-2">{r.attendance_date}</td><td className="px-3 py-2">{r.check_in_time}</td><td className="px-3 py-2">{r.employees?.full_name}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
