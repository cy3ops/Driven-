import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowDownRight,
  BookOpen,
  Download,
  Eye,
  Link2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import Navigation from '../components/Navigation';
import FileTypeIcon from '../components/FileTypeIcon';
import { useAuth } from '../hooks/useAuth';
import { sharedResourceService } from '../services/services';
import { formatDate, formatFileSize, downloadFile, viewFile } from '../utils/helpers';
import { FACULTIES, getProgrammesForFaculty } from '../utils/academicData';

const emptyUploadForm = (user) => ({
  title: '',
  description: '',
  courseCode: '',
  courseTitle: '',
  faculty: user?.faculty || '',
  programme: user?.programme || '',
  category: 'resource',
});

const SharedResources = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadForm, setUploadForm] = useState(() => emptyUploadForm(user));
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filters, setFilters] = useState({
    faculty: '',
    programme: '',
    course: '',
    category: '',
  });
  const [suggestions, setSuggestions] = useState([]);

  const uploadProgrammes = getProgrammesForFaculty(uploadForm.faculty);
  const filterProgrammes = getProgrammesForFaculty(filters.faculty);

  const buildQueryParams = useCallback(() => ({
    search: searchTerm,
    faculty: filters.faculty,
    programme: filters.programme,
    course: filters.course,
    category: filters.category,
  }), [searchTerm, filters]);

  const buildSuggestionParams = useCallback(() => ({
    search: searchTerm,
    faculty: filters.faculty || user?.faculty,
    programme: filters.programme || user?.programme,
    course: filters.course,
    category: filters.category,
  }), [searchTerm, filters, user?.faculty, user?.programme]);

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
      const response = await sharedResourceService.suggestResources({ ...params, limit: 6 });
      setSuggestions(response.suggestions || []);
    } catch (error) {
      setSuggestions([]);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();

    if (selectedFiles.length === 0 || !uploadForm.description) {
      toast.error('Please add a description and select at least one file');
      return;
    }

    try {
      setUploading(true);

      for (const file of selectedFiles) {
        await sharedResourceService.uploadResource(file, {
          ...uploadForm,
          title: uploadForm.title || file.name.replace(/\.[^/.]+$/, ''),
        });
      }

      toast.success(
        selectedFiles.length === 1
          ? 'Resource uploaded successfully'
          : `${selectedFiles.length} resources uploaded successfully`
      );
      setShowUploadForm(false);
      setUploadForm(emptyUploadForm(user));
      setSelectedFiles([]);
      fetchResources(buildQueryParams());
      fetchSuggestions(buildSuggestionParams());
    } catch (error) {
      toast.error('Upload failed: ' + (error.response?.data?.message || error.message));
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

  async function handleView(resourceId) {
    try {
      const blob = await sharedResourceService.downloadResource(resourceId);
      viewFile(blob);
    } catch (error) {
      toast.error('Preview failed');
    }
  }

  async function handleDelete(resourceId) {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;

    try {
      await sharedResourceService.deleteResource(resourceId);
      toast.success('Resource deleted');
      fetchResources(buildQueryParams());
      fetchSuggestions(buildSuggestionParams());
    } catch (error) {
      toast.error('Delete failed');
    }
  }

  async function handleCopyLink(resourceId) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/shared-resources/${resourceId}`);
      toast.success('Direct link copied');
    } catch (error) {
      toast.error('Unable to copy link');
    }
  }

  useEffect(() => {
    fetchResources(buildQueryParams());
    fetchSuggestions(buildSuggestionParams());
  }, [buildQueryParams, buildSuggestionParams]);

  useEffect(() => {
    if (location.state?.openUpload && user?.role === 'lecturer') {
      setShowUploadForm(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate, user?.role]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Library</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100">Shared Resources</h1>
          </div>
          {user?.role === 'lecturer' && (
            <button onClick={() => setShowUploadForm((value) => !value)} className="btn-primary flex items-center gap-2">
              <Upload size={20} /> Upload Resources
            </button>
          )}
        </div>

        {user?.role === 'lecturer' && (
          <section className="mb-6">
            <div className="mb-3 flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <Upload size={20} className="text-cyan-700 dark:text-cyan-300" />
              <h2 className="text-xl font-bold">Lecturer Upload</h2>
            </div>

            {showUploadForm ? (
              <div className="card p-5 sm:p-6">
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Title (optional for multiple files)"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="text"
                      placeholder="Course code"
                      value={uploadForm.courseCode}
                      onChange={(e) => setUploadForm({ ...uploadForm, courseCode: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div className="grid gap-4 lg:grid-cols-3">
                    <select
                      value={uploadForm.faculty}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, faculty: e.target.value, programme: '' }))}
                      className="input-field"
                    >
                      <option value="">Choose faculty</option>
                      {FACULTIES.map((faculty) => (
                        <option key={faculty.name} value={faculty.name}>{faculty.name}</option>
                      ))}
                    </select>
                    <select
                      value={uploadForm.programme}
                      onChange={(e) => setUploadForm((prev) => ({ ...prev, programme: e.target.value }))}
                      className="input-field"
                      disabled={!uploadForm.faculty}
                    >
                      <option value="">{uploadForm.faculty ? 'Choose programme' : 'Choose faculty first'}</option>
                      {uploadProgrammes.map((programme) => (
                        <option key={programme} value={programme}>{programme}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Course title"
                      value={uploadForm.courseTitle}
                      onChange={(e) => setUploadForm({ ...uploadForm, courseTitle: e.target.value })}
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
                  />

                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="resource">Resource</option>
                    <option value="lecture">Lecture</option>
                    <option value="assignment">Assignment</option>
                    <option value="reading">Reading</option>
                    <option value="announcement">Announcement</option>
                    <option value="other">Other</option>
                  </select>

                  <div className="rounded-lg border-2 border-dashed border-gray-300 p-5 text-center dark:border-slate-700">
                    <input
                      type="file"
                      multiple
                      onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                      className="hidden"
                      id="shared-file-input"
                    />
                    <label htmlFor="shared-file-input" className="cursor-pointer text-cyan-700 hover:text-cyan-800 dark:text-cyan-300">
                      {selectedFiles.length > 0 ? (
                        <span className="inline-flex flex-wrap items-center justify-center gap-3">
                          <FileTypeIcon file={selectedFiles[0]} />
                          <span>{selectedFiles.length === 1 ? selectedFiles[0].name : `${selectedFiles.length} files selected`}</span>
                        </span>
                      ) : (
                        'Click to select one or more files'
                      )}
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button type="submit" disabled={uploading} className="btn-primary">
                      {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                    <button type="button" onClick={() => setShowUploadForm(false)} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <button
                onClick={() => setShowUploadForm(true)}
                className="card flex w-full items-center justify-between gap-4 p-5 text-left hover:border-cyan-300 dark:hover:border-cyan-500"
              >
                <span>
                  <span className="block font-semibold text-slate-900 dark:text-slate-100">Add course material</span>
                  <span className="text-sm text-slate-500 dark:text-slate-400">Upload a single file or a batch, separate from student browsing.</span>
                </span>
                <Upload size={22} className="shrink-0 text-cyan-700 dark:text-cyan-300" />
              </button>
            )}
          </section>
        )}

        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <BookOpen size={20} className="text-cyan-700 dark:text-cyan-300" />
            <h2 className="text-xl font-bold">Browse Resources</h2>
          </div>

          <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-5 dark:border-slate-700 dark:bg-slate-900">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by letters, numbers, course code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
              {searchTerm && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-20 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  {suggestions.map((resource) => (
                    <button
                      key={resource._id}
                      type="button"
                      onClick={() => setSearchTerm(resource.title)}
                      className="block w-full px-4 py-3 text-left text-sm hover:bg-cyan-50 dark:hover:bg-slate-800"
                    >
                      <span className="block font-semibold text-slate-900 dark:text-slate-100">{resource.title}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {resource.courseCode || resource.courseTitle || resource.programme || resource.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <select
              value={filters.faculty}
              onChange={(e) => setFilters((prev) => ({ ...prev, faculty: e.target.value, programme: '' }))}
              className="input-field"
            >
              <option value="">All faculties</option>
              {FACULTIES.map((faculty) => (
                <option key={faculty.name} value={faculty.name}>{faculty.name}</option>
              ))}
            </select>

            <select
              value={filters.programme}
              onChange={(e) => setFilters((prev) => ({ ...prev, programme: e.target.value }))}
              className="input-field"
              disabled={!filters.faculty}
            >
              <option value="">{filters.faculty ? 'All programmes' : 'Choose faculty first'}</option>
              {filterProgrammes.map((programme) => (
                <option key={programme} value={programme}>{programme}</option>
              ))}
            </select>

            <input
              type="text"
              value={filters.course}
              onChange={(e) => setFilters((prev) => ({ ...prev, course: e.target.value }))}
              className="input-field"
              placeholder="Course code"
            />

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
        </section>

        {suggestions.length > 0 && !searchTerm && (
          <div className="card mb-6 p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Suggested resources</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Matched to your faculty and programme.</p>
              </div>
              <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700 dark:bg-cyan-950 dark:text-cyan-200">
                {suggestions.length}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {suggestions.map((resource) => (
                <Link
                  key={resource._id}
                  to={`/shared-resources/${resource._id}`}
                  className="rounded-lg border border-slate-200 p-4 transition-colors hover:border-cyan-300 hover:bg-cyan-50 dark:border-slate-700 dark:hover:border-cyan-500 dark:hover:bg-slate-900"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{resource.title}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{resource.courseCode || resource.courseTitle || resource.category}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {loading ? (
            <div className="card p-8 text-center text-gray-600 dark:text-slate-300">Loading resources...</div>
          ) : resources.length === 0 ? (
            <div className="card p-8 text-center text-gray-600 dark:text-slate-300">No resources available</div>
          ) : (
            resources.map((resource) => (
              <div key={resource._id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <FileTypeIcon file={resource} />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{resource.title}</h3>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 dark:text-slate-400">{resource.description}</p>
                    <p className="mt-2 break-words text-sm text-gray-500 dark:text-slate-500">{resource.originalName}</p>
                    <div className="mt-3 space-y-2 text-sm text-gray-500 dark:text-slate-400">
                      <p>{formatFileSize(resource.fileSize)} · {formatDate(resource.createdAt)}</p>
                      <p className="inline-flex items-center gap-2 rounded-full bg-cyan-100 px-2 py-1 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
                        {resource.category}
                      </p>
                      <p>
                        {resource.courseCode ? `Course code: ${resource.courseCode}` : 'No course code'}
                        {resource.courseTitle ? ` · ${resource.courseTitle}` : ''}
                        {' · '}Uploaded by {resource.lecturer?.firstName} {resource.lecturer?.lastName}
                        {resource.faculty || resource.lecturer?.faculty ? ` · ${resource.faculty || resource.lecturer?.faculty}` : ''}
                        {resource.programme || resource.lecturer?.programme ? ` · ${resource.programme || resource.lecturer?.programme}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2 md:flex md:flex-wrap md:items-center">
                    <button onClick={() => handleView(resource._id)} className="btn-secondary flex items-center justify-center md:px-3" title="View">
                      <Eye size={18} />
                    </button>
                    <button onClick={() => handleDownload(resource._id, resource.originalName)} className="btn-secondary flex items-center justify-center md:px-3" title="Download">
                      <Download size={18} />
                    </button>
                    {user?.role === 'student' && (
                      <button onClick={() => handleImport(resource._id)} className="btn-secondary flex items-center justify-center md:px-3" title="Import to drive">
                        <ArrowDownRight size={18} />
                      </button>
                    )}
                    <button onClick={() => handleCopyLink(resource._id)} className="btn-secondary flex items-center justify-center md:px-3" title="Copy direct link">
                      <Link2 size={18} />
                    </button>
                    {user?.role === 'lecturer' && resource.lecturer?._id === user.id && (
                      <button onClick={() => handleDelete(resource._id)} className="btn-danger flex items-center justify-center md:px-3" title="Delete">
                        <Trash2 size={18} />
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
