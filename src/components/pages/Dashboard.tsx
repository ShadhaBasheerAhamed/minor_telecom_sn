import { useMemo } from 'react';
import { Users, Wifi, Calendar, Ban, Power, TrendingUp, DollarSign, MessageSquare, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import type { DataSource } from '../../App';
import { useDataStore } from '../../lib/dataStore';

interface DashboardProps {
  dataSource: DataSource;
  theme: 'light' | 'dark';
}

export function Dashboard({ dataSource, theme }: DashboardProps) {
  const isDark = theme === 'dark';
  const { customers, complaints, payments } = useDataStore();

  // ─── Computed Live Stats ─────────────────────────────────────────────────────

  const scopedCustomers = useMemo(
    () => dataSource === 'All' ? customers : customers.filter(c => c.source === dataSource),
    [customers, dataSource]
  );

  const scopedComplaints = useMemo(
    () => dataSource === 'All' ? complaints : complaints.filter(c => c.source === dataSource),
    [complaints, dataSource]
  );

  const scopedPayments = useMemo(
    () => dataSource === 'All' ? payments : payments.filter(p => p.source === dataSource),
    [payments, dataSource]
  );

  // Customer KPIs
  const totalCustomers = scopedCustomers.length;
  const activeCustomers = scopedCustomers.filter(c => c.status === 'Active').length;
  const onlineCustomers = scopedCustomers.filter(c => c.status === 'Active').length; // approximate
  const expiredCustomers = scopedCustomers.filter(c => c.status === 'Expired').length;
  const suspendedCustomers = scopedCustomers.filter(c => c.status === 'Suspended').length;
  const disabledCustomers = 0; // future field

  // Date helpers
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const thisMonthPrefix = today.slice(0, 7);
  const lastMonthPrefix = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);

  const registeredToday = scopedCustomers.filter(c => c.joinDate === today).length;
  const registeredYesterday = scopedCustomers.filter(c => c.joinDate === yesterday).length;
  const registeredThisMonth = scopedCustomers.filter(c => c.joinDate?.startsWith(thisMonthPrefix)).length;
  const registeredLastMonth = scopedCustomers.filter(c => c.joinDate?.startsWith(lastMonthPrefix)).length;

  // Complaint stats
  const openComplaints = scopedComplaints.filter(c => c.status === 'Pending').length;
  const inProgressComplaints = scopedComplaints.filter(c => c.status === 'In Progress').length;
  const solvedComplaints = scopedComplaints.filter(c => c.status === 'Solved').length;
  const closedComplaints = scopedComplaints.filter(c => c.status === 'Closed').length;

  // Finance stats
  const pendingInvoices = scopedPayments.filter(p => p.status === 'Pending').length;
  const todayCollected = scopedPayments.filter(p => p.date === today && p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const yesterdayCollected = scopedPayments.filter(p => p.date === yesterday && p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const renewedToday = scopedPayments.filter(p => p.date === today).length;
  const renewedThisMonth = scopedPayments.filter(p => p.date?.startsWith(thisMonthPrefix) && p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const renewedLastMonth = scopedPayments.filter(p => p.date?.startsWith(lastMonthPrefix) && p.status === 'Paid').reduce((s, p) => s + p.amount, 0);

  // ─── Chart Data (dynamic based on filtered data) ──────────────────────────

  const complaintsChartData = [
    { name: 'Open', value: openComplaints, color: '#3B82F6' },
    { name: 'Progress', value: inProgressComplaints, color: '#F59E0B' },
    { name: 'Solved', value: solvedComplaints, color: '#22C55E' },
    { name: 'Closed', value: closedComplaints, color: '#8B5CF6' },
  ].filter(d => d.value > 0);

  const onlineUsersData = [
    { time: '00:00', users: Math.floor(totalCustomers * 0.3) },
    { time: '04:00', users: Math.floor(totalCustomers * 0.25) },
    { time: '08:00', users: Math.floor(totalCustomers * 0.45) },
    { time: '12:00', users: Math.floor(totalCustomers * 0.65) },
    { time: '16:00', users: Math.floor(totalCustomers * 0.75) },
    { time: '20:00', users: Math.floor(totalCustomers * 0.85) },
    { time: '23:00', users: Math.floor(totalCustomers * 0.8) },
  ];

  // Invoke payments by month for charts
  const monthlyPayments = useMemo(() => {
    const map: Record<string, number> = {};
    scopedPayments.filter(p => p.status === 'Paid').forEach(p => {
      const month = p.date?.slice(0, 7) ?? 'Unknown';
      map[month] = (map[month] ?? 0) + p.amount;
    });
    return Object.entries(map).sort().slice(-6).map(([month, amount]) => ({
      month: new Date(month + '-01').toLocaleString('default', { month: 'short' }),
      amount,
    }));
  }, [scopedPayments]);

  const onlinePaymentsData = useMemo(() => {
    const map: Record<string, { online: number; offline: number }> = {};
    scopedPayments.forEach(p => {
      const month = p.date?.slice(0, 7) ?? 'Unknown';
      if (!map[month]) map[month] = { online: 0, offline: 0 };
      if (['UPI', 'Card', 'Net Banking'].includes(p.method)) {
        map[month].online += p.amount;
      } else {
        map[month].offline += p.amount;
      }
    });
    return Object.entries(map).sort().slice(-6).map(([month, val]) => ({
      month: new Date(month + '-01').toLocaleString('default', { month: 'short' }),
      ...val,
    }));
  }, [scopedPayments]);

  // Weekly registrations
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const registrationsData = daysOfWeek.map((day, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() - 1 - i));
    const dateStr = d.toISOString().split('T')[0];
    return { day, value: scopedCustomers.filter(c => c.joinDate === dateStr).length };
  });

  const renewalsData = daysOfWeek.map((day, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() - 1 - i));
    const dateStr = d.toISOString().split('T')[0];
    return { day, value: scopedPayments.filter(p => p.date === dateStr && p.status === 'Paid').length };
  });

  const expiredData = daysOfWeek.map((day, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() - 1 - i));
    const dateStr = d.toISOString().split('T')[0];
    return { day, value: scopedCustomers.filter(c => c.status === 'Expired' && c.joinDate === dateStr).length };
  });

  // ─── KPI Cards ─────────────────────────────────────────────────────────────

  const kpiCards = [
    { label: 'TOTAL', value: String(totalCustomers), icon: Users, color: '#3B82F6' },
    { label: 'ACTIVE', value: String(activeCustomers), icon: TrendingUp, color: '#22C55E' },
    { label: 'ONLINE', value: String(onlineCustomers), icon: Wifi, color: '#06B6D4' },
    { label: 'EXPIRED', value: String(expiredCustomers), icon: Calendar, color: '#F59E0B' },
    { label: 'SUSPENDED', value: String(suspendedCustomers), icon: Ban, color: '#EF4444' },
    { label: 'DISABLED', value: String(disabledCustomers), icon: Power, color: '#6B7280' },
  ];

  const customerStats = [
    { label: 'New Customers', value: String(totalCustomers) },
    { label: 'FDP Crossed Users', value: String(expiredCustomers) },
    { label: 'Registered Today', value: String(registeredToday) },
    { label: 'Registered Yesterday', value: String(registeredYesterday) },
    { label: 'Registered This Month', value: String(registeredThisMonth) },
    { label: 'Registered Last Month', value: String(registeredLastMonth) },
  ];

  const customerStats2 = [
    { label: 'Tomorrow Expired', value: '0' },
    { label: 'Expiring in next 7 days', value: String(expiredCustomers) },
    { label: 'Expiring prev 7 days', value: '0' },
    { label: 'Net Verified Customers', value: String(activeCustomers) },
  ];

  const financeStats = [
    { label: 'Pending Invoices', value: String(pendingInvoices) },
    { label: "Today's Collected", value: todayCollected ? `₹${todayCollected.toLocaleString()}` : '₹0' },
    { label: 'Yesterday Collected', value: yesterdayCollected ? `₹${yesterdayCollected.toLocaleString()}` : '₹0' },
    { label: 'Renewed Today', value: String(renewedToday) },
    { label: 'Renewed This Month', value: renewedThisMonth ? `₹${renewedThisMonth.toLocaleString()}` : '₹0' },
    { label: 'Renewed Last Month', value: renewedLastMonth ? `₹${renewedLastMonth.toLocaleString()}` : '₹0' },
  ];

  const complaintStats = [
    { label: 'Open', value: String(openComplaints) },
    { label: 'In Progress', value: String(inProgressComplaints) },
    { label: 'Solved', value: String(solvedComplaints) },
    { label: 'Closed', value: String(closedComplaints) },
    { label: 'Total', value: String(scopedComplaints.length) },
    { label: 'Mine', value: '1' },
  ];

  const currentTime = new Date().toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });

  // ─── Tooltip style ─────────────────────────────────────────────────────────

  const tooltipStyle = {
    backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
    border: 'none',
    borderRadius: '12px',
    backdropFilter: 'blur(10px)',
    color: isDark ? '#E1E1E6' : '#000000',
  };

  const cardCls = `p-6 rounded-2xl border backdrop-blur-xl ${isDark ? 'bg-white/5 border-white/10' : 'bg-white/60 border-white/20'}`;
  const boxShadow = isDark ? '0 8px 32px 0 rgba(0,0,0,0.37)' : '0 8px 32px 0 rgba(31,38,135,0.15)';

  return (
    <div className="space-y-6 pb-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className={`${cardCls} transition-all hover:scale-105 ${isDark ? 'hover:bg-white/10' : 'hover:bg-white/80'}`} style={{ boxShadow }}>
              <div className="flex items-center justify-between mb-3">
                <div className="p-3 rounded-xl" style={{ backgroundColor: `${card.color}20` }}>
                  <Icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
              </div>
              <div className="text-4xl mb-2" style={{ color: card.color }}>{card.value}</div>
              <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Customer Statistics */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-500/20"><Users className="w-5 h-5 text-purple-400" /></div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Customer Statistics</h3>
          </div>
          <div className="space-y-3">
            {customerStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</span>
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Statistics 2 */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-cyan-500/20"><Calendar className="w-5 h-5 text-cyan-400" /></div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Expiry Statistics</h3>
          </div>
          <div className="space-y-3">
            {customerStats2.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</span>
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Finance Statistics */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-green-500/20"><DollarSign className="w-5 h-5 text-green-400" /></div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Finance Statistics</h3>
          </div>
          <div className="space-y-3">
            {financeStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</span>
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Complaint Statistics */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-500/20"><MessageSquare className="w-5 h-5 text-blue-400" /></div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Complaint Statistics</h3>
          </div>
          <div className="space-y-3">
            {complaintStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stat.label}</span>
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {[
          { title: 'Registrations', data: registrationsData, color: '#8B5CF6' },
          { title: 'Renewals', data: renewalsData, color: '#22C55E' },
          { title: 'Expired', data: expiredData, color: '#F59E0B' },
        ].map(({ title, data, color }) => (
          <div key={title} className={cardCls} style={{ boxShadow }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
              <Download className={`w-5 h-5 cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`} />
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
                <XAxis dataKey="day" stroke={isDark ? '#8D8D99' : '#6B7280'} />
                <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Complaints Pie */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Complaints</h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          {complaintsChartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={complaintsChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {complaintsChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {complaintsChartData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{item.name} ({item.value})</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className={`flex items-center justify-center h-48 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No complaints</div>
          )}
        </div>

        {/* Online Users Area */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Online Users</h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={onlineUsersData}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="time" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="users" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Invoice Payments */}
        <div className={cardCls} style={{ boxShadow }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Invoice Payments</h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyPayments.length > 0 ? monthlyPayments : [{ month: 'No data', amount: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="month" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="amount" fill="#3B82F6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Online Payments Full-Width */}
      <div className={cardCls} style={{ boxShadow }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>Online Payments</h3>
          <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={onlinePaymentsData.length > 0 ? onlinePaymentsData : [{ month: 'No data', online: 0, offline: 0 }]}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
            <XAxis dataKey="month" stroke={isDark ? '#8D8D99' : '#6B7280'} />
            <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="online" stackId="a" fill="#06B6D4" />
            <Bar dataKey="offline" stackId="a" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="text-center pt-4">
        <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
          Server Time: {currentTime}
        </p>
      </div>
    </div>
  );
}
