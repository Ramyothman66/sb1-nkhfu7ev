import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus } from 'lucide-react';

export default function PayrollManagement() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    month: new Date().toISOString().slice(0, 7),
    year: new Date().getFullYear(),
    basic_salary: '',
    overtime_amount: '0',
    deductions: '0',
    loan_installment: '0',
  });

  useEffect(() => {
    loadPayrolls();
    loadEmployees();
  }, []);

  const loadPayrolls = async () => {
    const { data } = await supabase
      .from('payroll')
      .select('*, employees(full_name, employee_code)')
      .order('created_at', { ascending: false });
    if (data) setPayrolls(data);
  };

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('id, full_name, employee_code, salary').eq('status', 'active');
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const basicSalary = parseFloat(formData.basic_salary);
    const overtime = parseFloat(formData.overtime_amount);
    const deductions = parseFloat(formData.deductions);
    const loanInstallment = parseFloat(formData.loan_installment);
    const netSalary = basicSalary + overtime - deductions - loanInstallment;

    await supabase.from('payroll').insert([{
      ...formData,
      basic_salary: basicSalary,
      overtime_amount: overtime,
      deductions,
      loan_installment: loanInstallment,
      net_salary: netSalary,
      year: parseInt(formData.year.toString()),
      payment_date: new Date().toISOString().split('T')[0]
    }]);
    loadPayrolls();
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      month: new Date().toISOString().slice(0, 7),
      year: new Date().getFullYear(),
      basic_salary: '',
      overtime_amount: '0',
      deductions: '0',
      loan_installment: '0',
    });
    setShowForm(false);
  };

  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>كشف مرتبات جديد</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">كشوف المرتبات</h2>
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
                <label className="block text-sm font-medium mb-1">الشهر</label>
                <input type="month" required value={formData.month} onChange={(e) => setFormData({ ...formData, month: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">المرتب الأساسي</label>
                <input type="number" step="0.01" required value={formData.basic_salary} onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">العمل الإضافي</label>
                <input type="number" step="0.01" value={formData.overtime_amount} onChange={(e) => setFormData({ ...formData, overtime_amount: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الاستقطاعات</label>
                <input type="number" step="0.01" value={formData.deductions} onChange={(e) => setFormData({ ...formData, deductions: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">قسط القرض</label>
                <input type="number" step="0.01" value={formData.loan_installment} onChange={(e) => setFormData({ ...formData, loan_installment: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={resetForm} className="px-6 py-2 border rounded-lg">إلغاء</button>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg">حفظ</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="px-2 py-2">صافي المرتب</th>
              <th className="px-2 py-2">قسط القرض</th>
              <th className="px-2 py-2">الاستقطاعات</th>
              <th className="px-2 py-2">العمل الإضافي</th>
              <th className="px-2 py-2">المرتب الأساسي</th>
              <th className="px-2 py-2">الشهر</th>
              <th className="px-2 py-2">الموظف</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map((payroll) => (
              <tr key={payroll.id} className="border-b hover:bg-gray-50">
                <td className="px-2 py-2 font-semibold text-green-600">{payroll.net_salary} جنيه</td>
                <td className="px-2 py-2">{payroll.loan_installment} جنيه</td>
                <td className="px-2 py-2">{payroll.deductions} جنيه</td>
                <td className="px-2 py-2">{payroll.overtime_amount} جنيه</td>
                <td className="px-2 py-2">{payroll.basic_salary} جنيه</td>
                <td className="px-2 py-2">{payroll.month}</td>
                <td className="px-2 py-2">{payroll.employees?.full_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
