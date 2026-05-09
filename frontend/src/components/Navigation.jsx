import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { Home, Cloud, BookOpen, User, LogOut, Moon, Sun } from 'lucide-react';

const Navigation = () => {
  const navigate = useNavigate();
  const { user, loginTimestamp, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const loginTime = loginTimestamp
    ? new Date(loginTimestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      })
    : null;
  const localTime = new Date(now).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const loggedInDuration = loginTimestamp ? Math.max(0, Math.floor((now - loginTimestamp) / 60000)) : null;

  const durationText = (() => {
    if (loggedInDuration === null) return '';
    const hours = Math.floor(loggedInDuration / 60);
    const minutes = loggedInDuration % 60;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes} min`;
  })();

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/', id: 'dashboard' },
    { icon: Cloud, label: 'Personal Drive', path: '/drive', id: 'drive' },
    { icon: BookOpen, label: 'Shared Resources', path: '/shared-resources', id: 'resources' },
    { icon: User, label: 'Profile', path: '/profile', id: 'profile' },
  ];

  return (
    <nav className="bg-white shadow dark:bg-slate-950 dark:border-b dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate('/')}
              className="text-2xl font-bold text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
            >
              Driven
            </button>
          </div>

          <div className="order-3 flex w-full items-center justify-between gap-1 overflow-x-auto border-t border-gray-100 pt-2 dark:border-slate-800 sm:order-none sm:w-auto sm:border-t-0 sm:pt-0 lg:gap-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className="flex min-w-12 items-center justify-center gap-2 rounded-lg px-3 py-2 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 transition-colors dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
                aria-label={item.label}
                title={item.label}
              >
                <item.icon size={18} />
                <span className="hidden lg:inline">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Light mode' : 'Dark mode'}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="hidden md:flex flex-col text-right text-xs text-slate-600 dark:text-slate-300">
              <span>{[user?.surname, user?.firstName, user?.lastName].filter(Boolean).join(' ')}</span>
              <span>Local time {localTime}</span>
              {loginTime && <span title={timeZone}>Logged in {durationText} ago at {loginTime}</span>}
            </div>
            <button
              onClick={handleLogout}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/60 dark:hover:bg-red-950/40"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
        <div className="pb-3 text-xs text-slate-600 dark:text-slate-300 md:hidden">
          <span>{localTime}</span>
          {loginTime && <span> · Logged in {durationText} ago</span>}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
