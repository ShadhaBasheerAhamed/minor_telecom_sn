import { Users, Wifi, Calendar, Ban, Power, TrendingUp, FileText, DollarSign, MessageSquare, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import type { DataSource } from '../../App';

interface DashboardProps {
  dataSource: DataSource;
  theme: 'light' | 'dark';
}

// Chart Data
const registrationsData = [
  { day: 'Mon', value: 0 },
  { day: 'Tue', value: 0 },
  { day: 'Wed', value: 0 },
  { day: 'Thu', value: 0 },
  { day: 'Fri', value: 0 },
  { day: 'Sat', value: 0 },
  { day: 'Sun', value: 0 },
];

const renewalsData = [
  { day: 'Mon', value: 4 },
  { day: 'Tue', value: 2 },
  { day: 'Wed', value: 5 },
  { day: 'Thu', value: 3.5 },
  { day: 'Fri', value: 3 },
  { day: 'Sat', value: 2 },
  { day: 'Sun', value: 0 },
];

const expiredData = [
  { day: 'Mon', value: 0 },
  { day: 'Tue', value: 0 },
  { day: 'Wed', value: 0 },
  { day: 'Thu', value: 0 },
  { day: 'Fri', value: 0 },
  { day: 'Sat', value: 0 },
  { day: 'Sun', value: 0 },
];

const complaintsData = [
  { name: 'Open', value: 5, color: '#3B82F6' },
  { name: 'Reopened', value: 8, color: '#EF4444' },
  { name: 'Progress', value: 12, color: '#F59E0B' },
  { name: 'Resolved', value: 20, color: '#22C55E' },
  { name: 'Closed', value: 15, color: '#8B5CF6' },
];

const onlineUsersData = [
  { time: '00:00', users: 30 },
  { time: '04:00', users: 25 },
  { time: '08:00', users: 40 },
  { time: '12:00', users: 65 },
  { time: '16:00', users: 75 },
  { time: '20:00', users: 90 },
  { time: '23:00', users: 85 },
];

const invoicePaymentsData = [
  { month: 'May', amount: 1200 },
  { month: 'Jun', amount: 1600 },
  { month: 'Jul', amount: 1400 },
  { month: 'Aug', amount: 1900 },
  { month: 'Sep', amount: 1700 },
  { month: 'Oct', amount: 2100 },
];

const onlinePaymentsData = [
  { month: 'May', online: 800, offline: 400 },
  { month: 'Jun', online: 1000, offline: 600 },
  { month: 'Jul', online: 900, offline: 500 },
  { month: 'Aug', online: 1200, offline: 700 },
  { month: 'Sep', online: 1100, offline: 600 },
  { month: 'Oct', online: 1400, offline: 700 },
];

export function Dashboard({ dataSource, theme }: DashboardProps) {
  const isDark = theme === 'dark';

  const kpiCards = [
    { label: 'TOTAL', value: '179', icon: Users, color: '#3B82F6' },
    { label: 'ACTIVE', value: '112', icon: TrendingUp, color: '#22C55E' },
    { label: 'ONLINE', value: '104', icon: Wifi, color: '#06B6D4' },
    { label: 'EXPIRED', value: '67', icon: Calendar, color: '#F59E0B' },
    { label: 'SUSPENDED', value: '4', icon: Ban, color: '#EF4444' },
    { label: 'DISABLED', value: '2', icon: Power, color: '#6B7280' },
  ];

  const customerStats = [
    { label: 'New Customers', value: '7' },
    { label: 'FDP Crossed Users', value: '1' },
    { label: 'Registered Today', value: '0' },
    { label: 'Registered Yesterday', value: '4' },
    { label: 'Registered This Month', value: '5' },
    { label: 'Registered Last Month', value: '6' },
  ];

  const customerStats2 = [
    { label: 'Tomorrow Expired', value: '0' },
    { label: 'Expiring in next 7 days', value: '54' },
    { label: 'Expiring prev 7 days', value: '0' },
    { label: 'Net Verified Customers', value: '1' },
  ];

  const financeStats = [
    { label: 'Pending Invoices', value: '96' },
    { label: 'Today\'s Collected', value: '542' },
    { label: 'Yesterday Collected', value: '1,500' },
    { label: 'Renewed Today', value: '5' },
    { label: 'Renewed Yesterday', value: '1,203' },
    { label: 'Renewed This Month', value: '50,000' },
  ];

  const complaintStats = [
    { label: 'Open', value: '0' },
    { label: 'Reopened', value: '3' },
    { label: 'Progress', value: '2' },
    { label: 'Resolved', value: '6' },
    { label: 'Closed', value: '10' },
    { label: 'Mine', value: '1' },
  ];

  const currentTime = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className="space-y-6 pb-8">
      {/* KPI Cards - 6 columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`p-6 rounded-2xl border backdrop-blur-xl transition-all hover:scale-105 ${
                isDark
                  ? 'bg-white/5 border-white/10 hover:bg-white/10'
                  : 'bg-white/60 border-white/20 hover:bg-white/80'
              }`}
              style={{
                boxShadow: isDark
                  ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
                  : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: `${card.color}20` }}
                >
                  <Icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
              </div>
              <div
                className="text-4xl mb-2"
                style={{ color: card.color }}
              >
                {card.value}
              </div>
              <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {card.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Statistics Cards - 4 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Customer Statistics */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-500/20">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Customer Statistics
            </h3>
          </div>
          <div className="space-y-3">
            {customerStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </span>
                <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Statistics 2 */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-cyan-500/20">
              <Calendar className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Customer Statistics
            </h3>
          </div>
          <div className="space-y-3">
            {customerStats2.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </span>
                <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Finance Statistics */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-green-500/20">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Finance Statistics
            </h3>
          </div>
          <div className="space-y-3">
            {financeStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </span>
                <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Complaint Statistics */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-500/20">
              <MessageSquare className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Complaint Statistics
            </h3>
          </div>
          <div className="space-y-3">
            {complaintStats.map((stat, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </span>
                <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 1 - 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Registrations */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Registrations
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={registrationsData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="day" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Bar dataKey="value" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Renewals */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Renewals
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={renewalsData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="day" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Bar dataKey="value" fill="#22C55E" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expired */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Expired
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={expiredData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="day" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Bar dataKey="value" fill="#F59E0B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 - 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Complaints */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Complaints
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={complaintsData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {complaintsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {complaintsData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Online Users */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Online Users
            </h3>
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
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Area
                type="monotone"
                dataKey="users"
                stroke="#22C55E"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorUsers)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Invoice Payments */}
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Invoice Payments
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={invoicePaymentsData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="month" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Bar dataKey="amount" fill="#3B82F6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 3 - Online Payments (Full Width or 2/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <div
          className={`p-6 rounded-2xl border backdrop-blur-xl ${
            isDark
              ? 'bg-white/5 border-white/10'
              : 'bg-white/60 border-white/20'
          }`}
          style={{
            boxShadow: isDark
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
              : '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Online Payments
            </h3>
            <Download className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={onlinePaymentsData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff20' : '#00000020'} />
              <XAxis dataKey="month" stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <YAxis stroke={isDark ? '#8D8D99' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A1B2Eee' : '#ffffffee',
                  border: 'none',
                  borderRadius: '12px',
                  backdropFilter: 'blur(10px)',
                  color: isDark ? '#E1E1E6' : '#000000',
                }}
              />
              <Bar dataKey="online" stackId="a" fill="#06B6D4" radius={[0, 0, 0, 0]} />
              <Bar dataKey="offline" stackId="a" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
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
