import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus } from 'lucide-react';

export default function LoanManagement() {
  const [loans, setLoans] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    loan_amount: '',
    monthly_installment: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    loadLoans();
    loadEmployees();
  }, []);

  const loadLoans = async () => {
    const { data } = await supabase
      .from('loans')
      .select('*, employees(full_name, employee_code)')
      .order('created_at', { ascending: false });
    if (data) setLoans(data);
  };

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, full_name, employee_code').eq('status', 'active');
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const loanAmount = parseFloat(formData.loan_amount);
    await supabase.from('loans').insert([{
      ...formData,
      loan_amount: loanAmount,
      remaining_amount: loanAmount,
      monthly_installment: parseFloat(formData.monthly_installment),
      status: 'active'
    }]);
    loadLoans();
    resetForm();
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('loans').update({ status }).eq('id', id);
    loadLoans();
  };

  const resetForm = () => {
    setFormData({ employee_id: '', loan_amount: '', monthly_installment: '', start_date: '', end_date: '' });
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>قرض جديد</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">إدارة القروض</h2>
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
                <label className="block text-sm font-medium mb-1">مبلغ القرض</label>
                <input type="number" step="0.01" required value={formData.loan_amount} onChange={(e) => setFormData({ ...formData, loan_amount: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">القسط الشهري</label>
                <input type="number" step="0.01" required value={formData.monthly_installment} onChange={(e) => setFormData({ ...formData, monthly_installment: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">تاريخ البداية</label>
                <input type="date" required value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right col-span-2">
                <label className="block text-sm font-medium mb-1">تاريخ النهاية</label>
                <input type="date" required value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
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
              <th className="px-3 py-2">المبلغ المتبقي</th>
              <th className="px-3 py-2">القسط الشهري</th>
              <th className="px-3 py-2">تاريخ النهاية</th>
              <th className="px-3 py-2">تاريخ البداية</th>
              <th className="px-3 py-2">مبلغ القرض</th>
              <th className="px-3 py-2">الموظف</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id} className="border-b hover:bg-gray-50">
                <td className="px-3 py-2">
                  <button onClick={() => updateStatus(loan.id, loan.status === 'active' ? 'closed' : 'active')} className="px-2 py-1 text-xs bg-blue-600 text-white rounded">
                    {loan.status === 'active' ? 'إغلاق' : 'تفعيل'}
                  </button>
                </td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-1 rounded text-xs ${loan.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {loan.status === 'active' ? 'نشط' : 'مغلق'}
                  </span>
                </td>
                <td className="px-3 py-2">{loan.remaining_amount} جنيه</td>
                <td className="px-3 py-2">{loan.monthly_installment} جنيه</td>
                <td className="px-3 py-2">{loan.end_date}</td>
                <td className="px-3 py-2">{loan.start_date}</td>
                <td className="px-3 py-2">{loan.loan_amount} جنيه</td>
                <td className="px-3 py-2">{loan.employees?.full_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
