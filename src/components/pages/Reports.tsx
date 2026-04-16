import { useState } from 'react';
import { FileText, Download, Calendar, Play, TrendingUp } from 'lucide-react';
import type { DataSource } from '../../App';
import { useDataStore } from '../../lib/dataStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportsProps {
  dataSource: DataSource;
  theme: 'light' | 'dark';
}

type ReportType = 'Revenue Report' | 'User Growth Report' | 'Complaint Resolution Report' | 'Payment Transaction Report' | 'Lead Conversion Report';
type DateRange = 'Last 7 Days' | 'Last 30 Days' | 'Last 3 Months' | 'Last 6 Months' | 'Last Year';

interface ScheduledReport {
  id: number;
  name: string;
  type: string;
  lastRun: string;
  nextRun: string;
}

export function Reports({ dataSource, theme }: ReportsProps) {
  const isDark = theme === 'dark';
  const { customers, complaints, payments, leads } = useDataStore();

  const [reportType, setReportType] = useState<ReportType>('Revenue Report');
  const [reportSource, setReportSource] = useState<'All' | 'BSNL' | 'RMAX'>(dataSource as 'All' | 'BSNL' | 'RMAX');
  const [dateRange, setDateRange] = useState<DateRange>('Last 30 Days');
  const [generated, setGenerated] = useState(false);
  const [reportData, setReportData] = useState<{ label: string; value: number | string }[]>([]);
  const [chartData, setChartData] = useState<{ name: string; value: number }[]>([]);
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([]);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ name: '', type: 'Revenue', nextRun: '' });


  const cardClass = `p-6 rounded-xl border ${
    isDark ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl' : 'bg-white/80 border-gray-200 backdrop-blur-xl'
  }`;

  const generateReport = () => {
    const src = reportSource;

    const filterSrc = <T extends { source: string }>(arr: T[]) =>
      src === 'All' ? arr : arr.filter(x => x.source === src);

    if (reportType === 'Revenue Report' || reportType === 'Payment Transaction Report') {
      const filtered = filterSrc(payments);
      const paid = filtered.filter(p => p.status === 'Paid');
      const pending = filtered.filter(p => p.status === 'Pending');
      const failed = filtered.filter(p => p.status === 'Failed');
      setReportData([
        { label: 'Total Transactions', value: filtered.length },
        { label: 'Paid', value: paid.length },
        { label: 'Pending', value: pending.length },
        { label: 'Failed', value: failed.length },
        { label: 'Total Revenue (₹)', value: `₹${paid.reduce((s, p) => s + p.amount, 0).toLocaleString()}` },
        { label: 'Pending Amount (₹)', value: `₹${pending.reduce((s, p) => s + p.amount, 0).toLocaleString()}` },
      ]);
      setChartData([
        { name: 'Paid', value: paid.length },
        { name: 'Pending', value: pending.length },
        { name: 'Failed', value: failed.length },
      ]);
    } else if (reportType === 'User Growth Report') {
      const filtered = filterSrc(customers);
      const active = filtered.filter(c => c.status === 'Active');
      const expired = filtered.filter(c => c.status === 'Expired');
      const suspended = filtered.filter(c => c.status === 'Suspended');
      setReportData([
        { label: 'Total Customers', value: filtered.length },
        { label: 'Active', value: active.length },
        { label: 'Expired', value: expired.length },
        { label: 'Suspended', value: suspended.length },
        { label: 'BSNL Customers', value: filterSrc(customers.filter(c => c.source === 'BSNL')).length },
        { label: 'RMAX Customers', value: filterSrc(customers.filter(c => c.source === 'RMAX')).length },
      ]);
      setChartData([
        { name: 'Active', value: active.length },
        { name: 'Expired', value: expired.length },
        { name: 'Suspended', value: suspended.length },
      ]);
    } else if (reportType === 'Complaint Resolution Report') {
      const filtered = filterSrc(complaints);
      const solved = filtered.filter(c => c.status === 'Solved');
      const inProgress = filtered.filter(c => c.status === 'In Progress');
      const pending = filtered.filter(c => c.status === 'Pending');
      const closed = filtered.filter(c => c.status === 'Closed');
      const rate = filtered.length > 0 ? Math.round((solved.length / filtered.length) * 100) : 0;
      setReportData([
        { label: 'Total Complaints', value: filtered.length },
        { label: 'Solved', value: solved.length },
        { label: 'In Progress', value: inProgress.length },
        { label: 'Pending', value: pending.length },
        { label: 'Closed', value: closed.length },
        { label: 'Resolution Rate', value: `${rate}%` },
      ]);
      setChartData([
        { name: 'Solved', value: solved.length },
        { name: 'In Progress', value: inProgress.length },
        { name: 'Pending', value: pending.length },
        { name: 'Closed', value: closed.length },
      ]);
    } else if (reportType === 'Lead Conversion Report') {
      const filtered = filterSrc(leads);
      const hot = filtered.filter(l => l.status === 'Hot');
      const warm = filtered.filter(l => l.status === 'Warm');
      const cold = filtered.filter(l => l.status === 'Cold');
      const negotiating = filtered.filter(l => l.funnel === 'Negotiating');
      setReportData([
        { label: 'Total Leads', value: filtered.length },
        { label: 'Hot Leads', value: hot.length },
        { label: 'Warm Leads', value: warm.length },
        { label: 'Cold Leads', value: cold.length },
        { label: 'In Negotiation', value: negotiating.length },
        { label: 'Conversion Rate', value: filtered.length > 0 ? `${Math.round((hot.length / filtered.length) * 100)}%` : '0%' },
      ]);
      setChartData([
        { name: 'Hot', value: hot.length },
        { name: 'Warm', value: warm.length },
        { name: 'Cold', value: cold.length },
      ]);
    }

    setGenerated(true);
  };

  const downloadCSV = () => {
    const header = 'Metric,Value\n';
    const rows = reportData.map(r => `"${r.label}","${r.value}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType.replace(/ /g, '_')}_${dateRange.replace(/ /g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadScheduledCSV = (report: ScheduledReport) => {
    const content = `Report Name,${report.name}\nType,${report.type}\nLast Run,${report.lastRun}\nNext Run,${report.nextRun}\n`;
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.name.replace(/ /g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className={`text-3xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Reports
      </h1>

      {/* Generate Reports Section */}
      <div className={cardClass}>
        <h2 className={`text-xl mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Generate New Report
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Report Type</label>
            <select
              value={reportType}
              onChange={e => { setReportType(e.target.value as ReportType); setGenerated(false); }}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-[#0F172A] border-[#334155] text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-cyan-500`}
            >
              <option>Revenue Report</option>
              <option>User Growth Report</option>
              <option>Complaint Resolution Report</option>
              <option>Payment Transaction Report</option>
              <option>Lead Conversion Report</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Source</label>
            <select
              value={reportSource}
              onChange={e => { setReportSource(e.target.value as 'All' | 'BSNL' | 'RMAX'); setGenerated(false); }}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-[#0F172A] border-[#334155] text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-cyan-500`}
            >
              <option>All</option>
              <option>BSNL</option>
              <option>RMAX</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Date Range</label>
            <select
              value={dateRange}
              onChange={e => { setDateRange(e.target.value as DateRange); setGenerated(false); }}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-[#0F172A] border-[#334155] text-white' : 'bg-white border-gray-300 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-cyan-500`}
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={generateReport}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${isDark ? 'bg-cyan-500 hover:bg-cyan-600 text-white' : 'bg-cyan-600 hover:bg-cyan-700 text-white'}`}
          >
            <FileText className="w-5 h-5" />
            Generate Report
          </button>
          {generated && (
            <button
              onClick={downloadCSV}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg border transition-all ${isDark ? 'border-[#334155] text-gray-300 hover:bg-white/5' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <Download className="w-5 h-5" />
              Download CSV
            </button>
          )}
        </div>
      </div>

      {/* Generated Report Results */}
      {generated && (
        <div className={cardClass}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-cyan-500/20">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className={`text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>{reportType}</h2>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Source: {reportSource} • {dateRange}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Summary Table */}
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
              <table className="w-full">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#0F172A]' : 'border-gray-200 bg-gray-50'}`}>
                    <th className={`text-left py-3 px-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Metric</th>
                    <th className={`text-right py-3 px-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((row, i) => (
                    <tr key={i} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-100'}`}>
                      <td className={`py-3 px-4 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{row.label}</td>
                      <td className={`py-3 px-4 text-sm text-right font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bar Chart */}
            <div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000015'} />
                  <XAxis dataKey="name" stroke={isDark ? '#8D8D99' : '#6B7280'} tick={{ fontSize: 12 }} />
                  <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                      border: 'none',
                      borderRadius: '12px',
                      backdropFilter: 'blur(10px)',
                      color: isDark ? '#E1E1E6' : '#000000',
                    }}
                  />
                  <Bar dataKey="value" fill="#06B6D4" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Reports Section */}
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Scheduled Reports
          </h2>
          <button
            onClick={() => setShowScheduleForm(true)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${isDark ? 'bg-white/10 hover:bg-white/15 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}
          >
            + Add Schedule
          </button>
        </div>

        {/* Add Schedule Form */}
        {showScheduleForm && (
          <div className={`mb-6 p-4 rounded-xl border ${isDark ? 'border-[#334155] bg-[#0F172A]' : 'border-gray-200 bg-gray-50'}`}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className={`block text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Report Name</label>
                <input
                  value={scheduleForm.name}
                  onChange={e => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                  placeholder="e.g. Monthly Revenue Report"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    isDark ? 'bg-[#1e293b] border-[#334155] text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                />
              </div>
              <div>
                <label className={`block text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Type</label>
                <select
                  value={scheduleForm.type}
                  onChange={e => setScheduleForm({ ...scheduleForm, type: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    isDark ? 'bg-[#1e293b] border-[#334155] text-white' : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                >
                  <option>Revenue</option>
                  <option>Users</option>
                  <option>Complaints</option>
                  <option>Payments</option>
                  <option>Leads</option>
                </select>
              </div>
              <div>
                <label className={`block text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Next Run Date</label>
                <input
                  type="date"
                  value={scheduleForm.nextRun}
                  onChange={e => setScheduleForm({ ...scheduleForm, nextRun: e.target.value })}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${
                    isDark ? 'bg-[#1e293b] border-[#334155] text-white' : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (!scheduleForm.name || !scheduleForm.nextRun) return;
                  setScheduledReports(prev => [...prev, {
                    id: Date.now(),
                    name: scheduleForm.name,
                    type: scheduleForm.type,
                    lastRun: '—',
                    nextRun: scheduleForm.nextRun,
                  }]);
                  setScheduleForm({ name: '', type: 'Revenue', nextRun: '' });
                  setShowScheduleForm(false);
                }}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-sm transition-all"
              >
                Save Schedule
              </button>
              <button
                onClick={() => setShowScheduleForm(false)}
                className={`px-4 py-2 rounded-lg border text-sm transition-all ${isDark ? 'border-[#334155] text-gray-400 hover:bg-white/5' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {scheduledReports.length === 0 ? (
          <div className={`py-16 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            <div className="text-5xl mb-4">📅</div>
            <p className="text-lg mb-1">No scheduled reports yet</p>
            <p className="text-sm">Click "Add Schedule" to create your first scheduled report</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                  {['Report Name', 'Type', 'Last Run', 'Next Run', 'Actions'].map(h => (
                    <th key={h} className={`text-left py-3 px-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scheduledReports.map((report) => (
                  <tr key={report.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                    <td className={`py-4 px-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>{report.name}</td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 rounded-full text-sm bg-cyan-500/20 text-cyan-400">{report.type}</span>
                    </td>
                    <td className={`py-4 px-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{report.lastRun}</div>
                    </td>
                    <td className={`py-4 px-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      <div className="flex items-center gap-2"><Calendar className="w-4 h-4" />{report.nextRun}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => downloadScheduledCSV(report)}
                          className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10 text-cyan-400' : 'hover:bg-gray-100 text-cyan-600'}`}
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={generateReport}
                          className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10 text-green-400' : 'hover:bg-gray-100 text-green-600'}`}
                          title="Run Now"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setScheduledReports(prev => prev.filter(r => r.id !== report.id))}
                          className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10 text-red-400' : 'hover:bg-gray-100 text-red-600'}`}
                          title="Remove"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
