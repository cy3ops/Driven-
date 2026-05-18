import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BookOpen, FolderOpen, Upload } from 'lucide-react';
import Navigation from '../components/Navigation';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100 sm:text-4xl">
            Welcome, {user?.firstName}!
          </h1>
          <p className="mt-2 text-sm capitalize text-gray-500 dark:text-slate-400">{user?.role}</p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          <div className="card p-5 sm:p-6">
            <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-slate-400">Storage Used</h3>
            <p className="text-3xl font-bold text-cyan-700">0 GB</p>
          </div>
          <div className="card p-5 sm:p-6">
            <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-slate-400">Total Files</h3>
            <p className="text-3xl font-bold text-cyan-700">0</p>
          </div>
          <div className="card p-5 sm:p-6">
            <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-slate-400">Available Storage</h3>
            <p className="text-3xl font-bold text-cyan-700">5 GB</p>
          </div>
        </div>

        <section className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 sm:text-2xl">Quick Actions</h2>
            <button
              onClick={() => navigate(user?.role === 'lecturer' ? '/shared-resources' : '/drive', { state: { openUpload: true } })}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-700 text-white hover:bg-cyan-800 transition-colors"
              aria-label={user?.role === 'lecturer' ? 'Upload shared resource' : 'Upload file'}
              title={user?.role === 'lecturer' ? 'Upload shared resource' : 'Upload file'}
            >
              <Upload size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <button
              onClick={() => navigate('/drive')}
              className="btn-primary flex items-center gap-3 p-4 text-left"
            >
              <FolderOpen size={22} /> Go to Personal Drive
            </button>
            <button
              onClick={() => navigate('/shared-resources')}
              className="btn-secondary flex items-center gap-3 p-4 text-left"
            >
              <BookOpen size={22} /> Browse Shared Resources
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
