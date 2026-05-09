import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { sharedResourceService } from '../services/services';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, downloadFile } from '../utils/helpers';
import { Download, Trash2, Upload, Search, Link2, ArrowDownRight } from 'lucide-react';
import Navigation from '../components/Navigation';
import FileTypeIcon from '../components/FileTypeIcon';

const SharedResources = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    courseCode: '',
    category: 'resource',
  });
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filters, setFilters] = useState({
    faculty: '',
    programme: '',
    course: '',
    category: '',
  });
  const [suggestions, setSuggestions] = useState([]);

  const buildQueryParams = useCallback(() => ({
    search: searchTerm,
    faculty: filters.faculty,
    programme: filters.programme,
    course: filters.course,
    category: filters.category,
  }), [searchTerm, filters]);

  const buildSuggestionParams = useCallback(() => ({
    search: searchTerm,
    faculty: filters.faculty,
    programme: filters.programme || user?.programme,
    course: filters.course,
    category: filters.category,
  }), [searchTerm, filters, user?.programme]);

  async function fetchResources(params = {}) {
    try {
      setLoading(true);
      const response = await sharedResourceService.listResources(params);
      setResources(response.resources || []);
    } catch (error) {
      toast.error('Failed to fetch resources');
    } finally {
      setLoading(false);
    }
  }

  async function fetchSuggestions(params = {}) {
    try {
      const response = await sharedResourceService.suggestResources({ ...params, limit: 5 });
      setSuggestions(response.suggestions || []);
    } catch (error) {
      setSuggestions([]);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!selectedFile || !uploadForm.title || !uploadForm.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setUploading(true);
      await sharedResourceService.uploadResource(selectedFile, uploadForm);
      toast.success('Resource uploaded successfully');
      setShowUploadForm(false);
      setUploadForm({ title: '', description: '', courseCode: '', category: 'resource' });
      setSelectedFile(null);
      fetchResources(buildQueryParams());
      fetchSuggestions(buildSuggestionParams());
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleImport(resourceId) {
    try {
      await sharedResourceService.importResource(resourceId);
      toast.success('Resource imported to your drive');
      fetchResources(buildQueryParams());
    } catch (error) {
      toast.error('Import failed: ' + (error.response?.data?.message || error.message));
    }
  }

  async function handleDownload(resourceId, fileName) {
    try {
      const blob = await sharedResourceService.downloadResource(resourceId);
      downloadFile(blob, fileName);
    } catch (error) {
      toast.error('Download failed');
    }
  }

  async function handleDelete(resourceId) {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await sharedResourceService.deleteResource(resourceId);
        toast.success('Resource deleted');
        fetchResources(buildQueryParams());
        fetchSuggestions(buildSuggestionParams());
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  }

  async function handleCopyLink(resourceId) {
    try {
      const shareUrl = `${window.location.origin}/shared-resources/${resourceId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Direct link copied to clipboard');
    } catch (error) {
      toast.error('Unable to copy link');
    }
  }

  useEffect(() => {
    fetchResources(buildQueryParams());
    fetchSuggestions(buildSuggestionParams());
  }, [searchTerm, filters, user?.programme, buildQueryParams, buildSuggestionParams]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
<div className="flex justify-between items-center mb-8 flex-wrap gap-4">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100">Shared Resources</h1>
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="btn-primary flex items-center gap-2"
          >
            <Upload size={20} /> Share Resource
          </button>
        </div>

        {/* Upload Form */}
        {showUploadForm && user?.role === 'lecturer' && (
          <div className="card p-6 mb-6">
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Title *"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="input-field"
                  required
                />
                <input
                  type="text"
                  placeholder="Course code"
                  value={uploadForm.courseCode}
                  onChange={(e) => setUploadForm({ ...uploadForm, courseCode: e.target.value })}
                  className="input-field"
                />
              </div>
              <textarea
                placeholder="Description *"
                value={uploadForm.description}
                onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                className="input-field"
                rows="3"
                required
              ></textarea>
              <select
                value={uploadForm.category}
                onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                className="input-field"
              >
                <option value="resource">Resource</option>
                <option value="lecture">Lecture</option>
                <option value="assignment">Assignment</option>
                <option value="reading">Reading</option>
              </select>
              <div className="border-2 border-dashed border-gray-300 p-4 text-center rounded-lg dark:border-slate-700">
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="hidden"
                  id="file-input"
                />
                <label htmlFor="file-input" className="cursor-pointer text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200">
                  {selectedFile ? (
                    <span className="inline-flex items-center gap-3">
                      <FileTypeIcon file={selectedFile} />
                      <span>{selectedFile.name}</span>
                    </span>
                  ) : (
                    'Click to select file'
                  )}
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={uploading} className="btn-primary">
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6 grid gap-4 lg:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Faculty</label>
            <input
              type="text"
              value={filters.faculty}
              onChange={(e) => setFilters((prev) => ({ ...prev, faculty: e.target.value }))}
              className="input-field"
              placeholder="Faculty"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Programme</label>
            <input
              type="text"
              value={filters.programme}
              onChange={(e) => setFilters((prev) => ({ ...prev, programme: e.target.value }))}
              className="input-field"
              placeholder="Programme"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course code</label>
            <input
              type="text"
              value={filters.course}
              onChange={(e) => setFilters((prev) => ({ ...prev, course: e.target.value }))}
              className="input-field"
              placeholder="Course code"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
              className="input-field"
            >
              <option value="">All topics</option>
              <option value="resource">Resource</option>
              <option value="lecture">Lecture</option>
              <option value="assignment">Assignment</option>
              <option value="reading">Reading</option>
              <option value="announcement">Announcement</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="card p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Suggested resources</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Based on recent activity in your programme.
                </p>
              </div>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700 dark:bg-cyan-950 dark:text-cyan-200">
                {suggestions.length} suggestions
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {suggestions.map((resource) => (
                <Link
                  key={resource._id}
                  to={`/shared-resources/${resource._id}`}
                  className="rounded-xl border border-slate-200 p-4 hover:border-cyan-300 hover:bg-cyan-50 transition-colors dark:border-slate-700 dark:hover:border-cyan-500 dark:hover:bg-slate-900"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{resource.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{resource.courseCode || resource.category}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {resource.lecturer?.firstName} {resource.lecturer?.lastName} • {resource.programme || resource.lecturer?.programme}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Resources List */}
        <div className="space-y-4">
          {loading ? (
            <div className="card p-8 text-center text-gray-600">Loading resources...</div>
          ) : resources.length === 0 ? (
            <div className="card p-8 text-center text-gray-600">No resources available</div>
          ) : (
            resources.map((resource) => (
              <div key={resource._id} className="card p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <FileTypeIcon file={resource} />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{resource.title}</h3>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 dark:text-slate-400">{resource.description}</p>
                    <p className="text-sm text-gray-500 mt-2 dark:text-slate-500">{resource.originalName}</p>
                    <div className="mt-3 space-y-2 text-sm text-gray-500 dark:text-slate-400">
                      <p>{formatFileSize(resource.fileSize)} · {formatDate(resource.createdAt)}</p>
                      <p className="inline-flex items-center gap-2 rounded-full bg-cyan-100 px-2 py-1 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
                        {resource.category}
                      </p>
                      <p>
                        {resource.courseCode ? `Course code: ${resource.courseCode}` : 'No course code'} • Uploaded by {resource.lecturer?.firstName} {resource.lecturer?.lastName}
                        {resource.faculty || resource.lecturer?.faculty ? ` • ${resource.faculty || resource.lecturer?.faculty}` : ''}
                        {resource.programme || resource.lecturer?.programme ? ` • ${resource.programme || resource.lecturer?.programme}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap items-center">
                    <button
                      onClick={() => handleDownload(resource._id, resource.originalName)}
                      className="text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200"
                      title="Download"
                    >
                      <Download size={20} />
                    </button>
                    {user?.role === 'student' && (
                      <button
                        onClick={() => handleImport(resource._id)}
                        className="text-green-600 hover:text-green-700"
                        title="Import"
                      >
                        <ArrowDownRight size={20} />
                      </button>
                    )}
                    <button
                      onClick={() => handleCopyLink(resource._id)}
                      className="text-slate-600 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white"
                      title="Copy direct link"
                    >
                      <Link2 size={20} />
                    </button>
                    {user?.role === 'lecturer' && resource.lecturer._id === user.id && (
                      <button
                        onClick={() => handleDelete(resource._id)}
                        className="text-red-600 hover:text-red-700"
                        title="Delete"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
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

export default SharedResources;
