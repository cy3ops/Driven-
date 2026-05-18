import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { Home, Cloud, BookOpen, User, LogOut, Moon, Sun, Clock } from 'lucide-react';

const Navigation = () => {
  const navigate = useNavigate();
  const { user, loginTimestamp, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const loginTime = loginTimestamp ? new Date(loginTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  const loggedInDuration = loginTimestamp ? Math.floor((Date.now() - loginTimestamp) / 60000) : null;

  const durationText = loggedInDuration !== null ? `${loggedInDuration} min` : '';

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/', id: 'dashboard' },
    { icon: Cloud, label: 'Personal Drive', path: '/drive', id: 'drive' },
    { icon: BookOpen, label: 'Shared Resources', path: '/shared-resources', id: 'resources' },
    { icon: User, label: 'Profile', path: '/profile', id: 'profile' },
  ];

  return (
    <nav className="sticky top-0 z-30 bg-white shadow dark:bg-slate-950 dark:border-b dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/')}
              className="text-2xl font-bold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              Driven
            </button>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:text-cyan-700 transition-colors dark:text-slate-300 dark:hover:text-cyan-300"
              >
                <item.icon size={18} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Light mode' : 'Dark mode'}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="hidden lg:flex flex-col text-right text-sm text-slate-600 dark:text-slate-300">
              <span>{[user?.surname, user?.firstName, user?.lastName].filter(Boolean).join(' ')}</span>
              {loginTime && <span>Logged in at {loginTime} ({durationText})</span>}
            </div>
            {loginTime && (
              <div className="flex items-center gap-1 rounded-lg bg-cyan-50 px-2 py-1 text-xs font-medium text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200 lg:hidden">
                <Clock size={14} />
                <span>{loginTime}</span>
                <span>({durationText})</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 flex items-center gap-2"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-2 pb-2 pt-1 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <div className="grid grid-cols-4 gap-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-medium text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-cyan-300"
            >
              <item.icon size={20} />
              <span className="leading-tight">{item.label.replace('Personal ', '').replace('Shared ', '')}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
