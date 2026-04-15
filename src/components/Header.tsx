import { Sun, Moon, User, Bell, Calendar, Wallet, Video, Download, ChevronDown } from 'lucide-react';
import type { DataSource } from '../App';

interface HeaderProps {
  theme: 'light' | 'dark';
  dataSource: DataSource;
  onThemeToggle: () => void;
  onDataSourceChange: (source: DataSource) => void;
}

export function Header({ theme, dataSource, onThemeToggle, onDataSourceChange }: HeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header
      className={`sticky top-0 z-40 h-20 border-b backdrop-blur-xl ${
        isDark
          ? 'bg-[#0D1117]/80 border-white/10'
          : 'bg-white/80 border-gray-200'
      }`}
      style={{
        boxShadow: isDark
          ? '0 4px 24px 0 rgba(0, 0, 0, 0.37)'
          : '0 4px 24px 0 rgba(31, 38, 135, 0.15)',
      }}
    >
      <div className="h-full flex items-center justify-between gap-6 px-8">
        {/* Left Side - Data Source & Date Picker */}
        <div className="flex items-center gap-4">
          {/* Data Source Dropdown */}
          <div
            className={`px-4 py-2 rounded-xl border backdrop-blur-xl ${
              isDark
                ? 'bg-white/5 border-white/10'
                : 'bg-white/60 border-white/20'
            }`}
          >
            <select
              value={dataSource}
              onChange={(e) => onDataSourceChange(e.target.value as DataSource)}
              className={`bg-transparent focus:outline-none cursor-pointer ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              <option value="All">All Data Sources</option>
              <option value="BSNL">BSNL</option>
              <option value="RMAX">RMAX</option>
            </select>
          </div>

          {/* Date Picker */}
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-xl ${
              isDark
                ? 'bg-white/5 border-white/10'
                : 'bg-white/60 border-white/20'
            }`}
          >
            <Calendar className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
            <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
              16 Nov, 2025
            </span>
          </div>
        </div>

        {/* Right Side - Wallet, Links, Notifications, Theme, Profile */}
        <div className="flex items-center gap-4">
          {/* Wallet Balance */}
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-xl ${
              isDark
                ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-purple-500/30'
                : 'bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200'
            }`}
          >
            <Wallet className="w-4 h-4 text-purple-400" />
            <span className={`${isDark ? 'text-white' : 'text-gray-900'}`}>
              INR 585.52
            </span>
          </div>

          {/* Video Tutorials */}
          <button
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-xl transition-all hover:scale-105 ${
              isDark
                ? 'bg-white/5 border-white/10 text-cyan-400 hover:bg-white/10'
                : 'bg-white/60 border-white/20 text-cyan-600 hover:bg-white/80'
            }`}
          >
            <Video className="w-4 h-4" />
            <span className="text-sm">Tutorials</span>
          </button>

          {/* Download App */}
          <button
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-xl transition-all hover:scale-105 ${
              isDark
                ? 'bg-white/5 border-white/10 text-green-400 hover:bg-white/10'
                : 'bg-white/60 border-white/20 text-green-600 hover:bg-white/80'
            }`}
          >
            <Download className="w-4 h-4" />
            <span className="text-sm">Download</span>
          </button>

          {/* Notification Bell */}
          <button
            className={`relative p-2 rounded-xl border backdrop-blur-xl transition-all hover:scale-105 ${
              isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10'
                : 'bg-white/60 border-white/20 hover:bg-white/80'
            }`}
          >
            <Bell className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onThemeToggle}
            className={`p-2 rounded-xl border backdrop-blur-xl transition-all hover:scale-105 ${
              isDark
                ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10'
                : 'bg-white/60 border-white/20 text-purple-600 hover:bg-white/80'
            }`}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Admin User Profile */}
          <div
            className={`flex items-center gap-3 px-4 py-2 rounded-xl border backdrop-blur-xl cursor-pointer transition-all hover:scale-105 ${
              isDark
                ? 'bg-white/5 border-white/10 hover:bg-white/10'
                : 'bg-white/60 border-white/20 hover:bg-white/80'
            }`}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%)',
              }}
            >
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col items-start">
              <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Admin User
              </span>
              <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Administrator
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
          </div>
        </div>
      </div>
    </header>
  );
}
