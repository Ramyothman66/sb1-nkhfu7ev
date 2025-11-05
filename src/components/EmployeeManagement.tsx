import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

interface Employee {
  id: string;
  employee_code: string;
  full_name: string;
  national_id: string;
  department_id: string | null;
  position: string;
  hire_date: string;
  salary: number;
  phone: string;
  email: string;
  address: string;
  status: string;
}

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    employee_code: '',
    full_name: '',
    national_id: '',
    department_id: '',
    position: '',
    hire_date: '',
    salary: '',
    phone: '',
    email: '',
    address: '',
    status: 'active',
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    const { data } = await supabase.from('employees').select('*').order('created_at', { ascending: false });
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const employeeData = { ...formData, salary: parseFloat(formData.salary) };

    if (editingEmployee) {
      await supabase.from('employees').update(employeeData).eq('id', editingEmployee.id);
    } else {
      await supabase.from('employees').insert([employeeData]);
    }
    loadEmployees();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('هل أنت متأكد؟')) {
      await supabase.from('employees').delete().eq('id', id);
      loadEmployees();
    }
  };

  const resetForm = () => {
    setFormData({ employee_code: '', full_name: '', national_id: '', department_id: '', position: '', hire_date: '', salary: '', phone: '', email: '', address: '', status: 'active' });
    setEditingEmployee(null);
    setShowForm(false);
  };

  const filteredEmployees = employees.filter(e => e.full_name.includes(searchTerm) || e.employee_code.includes(searchTerm));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          <Plus className="w-5 h-5" />
          <span>إضافة موظف</span>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">إدارة الموظفين</h2>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الكود</label>
                <input type="text" required value={formData.employee_code} onChange={(e) => setFormData({ ...formData, employee_code: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الاسم</label>
                <input type="text" required value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الرقم القومي</label>
                <input type="text" required value={formData.national_id} onChange={(e) => setFormData({ ...formData, national_id: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">الوظيفة</label>
                <input type="text" required value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-right" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">تاريخ التعيين</label>
                <input type="date" required value={formData.hire_date} onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">المرتب</label>
                <input type="number" required value={formData.salary} onChange={(e) => setFormData({ ...formData, salary: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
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
        <input type="text" placeholder="بحث..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full mb-4 px-4 py-2 border rounded-lg text-right" />
        <table className="w-full text-right text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-3">الإجراءات</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">المرتب</th>
              <th className="px-4 py-3">الوظيفة</th>
              <th className="px-4 py-3">الاسم</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => { setEditingEmployee(emp); setFormData({ ...emp, salary: emp.salary.toString(), department_id: emp.department_id || '' }); setShowForm(true); }} className="p-2 text-blue-600"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(emp.id)} className="p-2 text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${emp.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{emp.status === 'active' ? 'نشط' : 'معطل'}</span></td>
                <td className="px-4 py-3">{emp.salary}</td>
                <td className="px-4 py-3">{emp.position}</td>
                <td className="px-4 py-3">{emp.full_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
