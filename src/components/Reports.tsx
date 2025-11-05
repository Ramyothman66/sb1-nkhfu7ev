import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function Reports() {
  const [data, setData] = useState<any[]>([]);
  const [reportType, setReportType] = useState('leaves');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const generateReport = async () => {
    let query: any = supabase.from(reportType === 'leaves' ? 'leave_requests' : reportType === 'attendance' ? 'attendance_log' : 'absence_notes');

    if (reportType === 'leaves') {
      query = query.select('*, employees(full_name, employee_code)');
    } else if (reportType === 'attendance') {
      query = query.select('*, employees(full_name, employee_code)');
    } else {
      query = query.select('*, employees(full_name, employee_code)');
    }

    if (dateFrom) query = query.gte('created_at', dateFrom);
    if (dateTo) query = query.lte('created_at', dateTo);

    const { data: result } = await query;
    if (result) setData(result);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">التقارير الإدارية</h2>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-right">
            <label className="block text-sm font-medium mb-1">نوع التقرير</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-right">
              <option value="leaves">الإجازات</option>
              <option value="attendance">الحضور والانصراف</option>
              <option value="absence">الغيابات</option>
            </select>
          </div>
          <div className="text-right">
            <label className="block text-sm font-medium mb-1">من التاريخ</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div className="text-right">
            <label className="block text-sm font-medium mb-1">إلى التاريخ</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div className="flex items-end">
            <button onClick={generateReport} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">عرض التقرير</button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 overflow-x-auto">
        {reportType === 'leaves' && (
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-3 py-2">الحالة</th>
                <th className="px-3 py-2">عدد الأيام</th>
                <th className="px-3 py-2">النوع</th>
                <th className="px-3 py-2">الموظف</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item: any) => (
                <tr key={item.id} className="border-b">
                  <td className="px-3 py-2">{item.status}</td>
                  <td className="px-3 py-2">{item.total_days}</td>
                  <td className="px-3 py-2">{item.leave_type}</td>
                  <td className="px-3 py-2">{item.employees?.full_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
