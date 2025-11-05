import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus } from 'lucide-react';

export default function LeaveRequest() {
  const [requests, setRequests] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ employee_id: '', leave_type: 'annual', start_date: '', end_date: '', reason: '' });

  useEffect(() => { loadRequests(); loadEmployees(); }, []);

  const loadRequests = async () => {
    const { data } = await supabase.from('leave_requests').select('*, employees(full_name)').order('created_at', { ascending: false });
    if (data) setRequests(data);
  };

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, full_name').eq('status', 'active');
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const days = Math.ceil((new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    await supabase.from('leave_requests').insert([{ ...formData, total_days: days, status: 'pending' }]);
    loadRequests();
    resetForm();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('leave_requests').update({ status }).eq('id', id);
    loadRequests();
  };

  const resetForm = () => {
    setFormData({ employee_id: '', leave_type: 'annual', start_date: '', end_date: '', reason: '' });
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>طلب إجازة جديد</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">طلبات الإجازات</h2>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <select required value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })} className="col-span-2 px-3 py-2 border rounded-lg">
              <option value="">اختر الموظف</option>
              {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.full_name}</option>)}
            </select>
            <input type="date" required value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <input type="date" required value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="px-3 py-2 border rounded-lg" />
            <button type="submit" className="col-span-2 px-6 py-2 bg-blue-600 text-white rounded-lg">إرسال</button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-gray-50"><th className="px-3 py-2">الإجراءات</th><th className="px-3 py-2">الحالة</th><th className="px-3 py-2">الأيام</th><th className="px-3 py-2">إلى</th><th className="px-3 py-2">من</th><th className="px-3 py-2">الموظف</th></tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="border-b hover:bg-gray-50">
                <td className="px-3 py-2">
                  {r.status === 'pending' && (
                    <>
                      <button onClick={() => updateStatus(r.id, 'approved')} className="px-2 py-1 text-xs bg-green-600 text-white rounded mr-1">موافقة</button>
                      <button onClick={() => updateStatus(r.id, 'rejected')} className="px-2 py-1 text-xs bg-red-600 text-white rounded">رفض</button>
                    </>
                  )}
                </td>
                <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${r.status === 'approved' ? 'bg-green-100 text-green-700' : r.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100'}`}>{r.status}</span></td>
                <td className="px-3 py-2">{r.total_days}</td>
                <td className="px-3 py-2">{r.end_date}</td>
                <td className="px-3 py-2">{r.start_date}</td>
                <td className="px-3 py-2">{r.employees?.full_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
