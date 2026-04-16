import { LayoutDashboard, Users, MessageSquare, UserPlus, CreditCard, Database, FileText, LogOut, Radio, Wrench } from 'lucide-react';
import type { Page } from '../App';

interface SidebarProps {
  theme: 'light' | 'dark';
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

const navItems = [
  { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'customers' as Page, label: 'Customers', icon: Users },
  { id: 'complaints' as Page, label: 'Complaints', icon: MessageSquare },
  { id: 'leads' as Page, label: 'Leads', icon: UserPlus },
  { id: 'payment' as Page, label: 'Payment', icon: CreditCard },
  { id: 'master-records' as Page, label: 'Master Records', icon: Database },
  { id: 'reports' as Page, label: 'Reports', icon: FileText },
  { id: 'supabase-debug' as Page, label: 'Supabase Debug', icon: Wrench },
];

export function Sidebar({ theme, currentPage, onPageChange }: SidebarProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className={`fixed left-0 top-0 h-screen w-72 border-r backdrop-blur-xl z-50 ${
        isDark
          ? 'bg-[#0D1117]/80 border-white/10'
          : 'bg-white/80 border-gray-200'
      }`}
      style={{
        boxShadow: isDark
          ? '4px 0 24px 0 rgba(0, 0, 0, 0.37)'
          : '4px 0 24px 0 rgba(31, 38, 135, 0.15)',
      }}
    >
      {/* Logo/Brand */}
      <div className="p-6 border-b border-inherit">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%)',
            }}
          >
            <Radio className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1
              className="text-xl"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              SPT GLOBAL
            </h1>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Telecom Services
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 200px)' }}>
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => onPageChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-400 border border-purple-500/30 shadow-lg'
                      : isDark
                      ? 'text-gray-400 hover:bg-white/5 hover:text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                  style={
                    isActive
                      ? {
                          boxShadow: '0 4px 16px 0 rgba(139, 92, 246, 0.25)',
                        }
                      : {}
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-inherit backdrop-blur-xl">
        <button
          onClick={() => {
            if (confirm('Are you sure you want to log out?')) {
              console.log('Logging out...');
            }
          }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:scale-105 ${
            isDark
              ? 'text-red-400 hover:bg-red-500/10 border border-red-500/20'
              : 'text-red-600 hover:bg-red-50 border border-red-200'
          }`}
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}
