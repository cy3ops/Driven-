import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sharedResourceService } from '../services/services';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, downloadFile } from '../utils/helpers';
import { Download, ArrowLeft } from 'lucide-react';
import Navigation from '../components/Navigation';

const LecturerProfile = () => {
  const { lecturerId } = useParams();
  const [profile, setProfile] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await sharedResourceService.getLecturerProfile(lecturerId);
        setProfile(response.lecturer);
        setResources(response.resources || []);
      } catch (error) {
        toast.error('Unable to load lecturer profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [lecturerId]);

  const handleDownload = async (resourceId, originalName) => {
    try {
      const blob = await sharedResourceService.downloadResource(resourceId);
      downloadFile(blob, originalName);
    } catch (error) {
      toast.error('Download failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <Navigation />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="card p-8 text-center text-gray-600">Loading lecturer profile...</div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <Navigation />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="card p-8 text-center text-gray-600">Lecturer profile not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/shared-resources" className="inline-flex items-center gap-2 text-cyan-700 hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200">
              <ArrowLeft size={18} /> Back to shared resources
            </Link>
            <h1 className="mt-4 text-3xl font-bold text-slate-950 dark:text-slate-100">{profile.surname} {profile.firstName} {profile.lastName}</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{profile.email}</p>
          </div>
          <div className="rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700 dark:bg-cyan-950 dark:text-cyan-200">
            Lecturer Profile
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_2fr] mb-8">
          <div className="card p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Faculty</h2>
                <p className="mt-1 text-slate-900 dark:text-slate-100">{profile.faculty || 'Not specified'}</p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Department</h2>
                <p className="mt-1 text-slate-900 dark:text-slate-100">{profile.department || 'Not specified'}</p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Programme</h2>
                <p className="mt-1 text-slate-900 dark:text-slate-100">{profile.programme || 'Not specified'}</p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Bio</h2>
                <p className="mt-1 text-slate-900 dark:text-slate-100">{profile.bio || 'No bio added yet'}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Shared documents</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">All files shared by this lecturer.</p>
          </div>
        </div>

        <div className="space-y-4">
          {resources.length === 0 ? (
            <div className="card p-8 text-center text-slate-600 dark:text-slate-400">No shared resources uploaded yet.</div>
          ) : (
            resources.map((resource) => (
              <div key={resource._id} className="card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{resource.title}</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{resource.description}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <span>{resource.courseCode || 'No course code'}</span>
                      <span>{resource.category}</span>
                      <span>{formatFileSize(resource.fileSize)}</span>
                      <span>{formatDate(resource.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleDownload(resource._id, resource.originalName)}
                      className="btn-primary inline-flex items-center gap-2"
                    >
                      <Download size={18} /> Download
                    </button>
                    <Link
                      to={`/shared-resources/${resource._id}`}
                      className="btn-secondary inline-flex items-center gap-2"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LecturerProfile;
