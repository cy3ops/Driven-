import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { fileService } from '../services/services';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, downloadFile, viewFile } from '../utils/helpers';
import { Download, Trash2, Upload, Search, Eye, Link2 } from 'lucide-react';
import Navigation from '../components/Navigation';
import FileTypeIcon from '../components/FileTypeIcon';

const PersonalDrive = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [storageStats, setStorageStats] = useState(null);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: handleDrop,
    multiple: true,
    noKeyboard: true,
  });

  async function handleDrop(acceptedFiles) {
    if (acceptedFiles.length === 0) return;
    await uploadFiles(acceptedFiles);
  }

  async function uploadFiles(selectedFiles) {
    try {
      setUploading(true);
      if (selectedFiles.length === 1) {
        await fileService.uploadFile(selectedFiles[0]);
      } else {
        await fileService.uploadFiles(selectedFiles);
      }
      toast.success(selectedFiles.length === 1 ? 'File uploaded successfully' : `${selectedFiles.length} files uploaded successfully`);
      fetchFiles();
      fetchStorageStats();
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  }

  async function fetchFiles() {
    try {
      setLoading(true);
      const response = await fileService.listFiles();
      setFiles(response.files || []);
    } catch (error) {
      toast.error('Failed to fetch files');
    } finally {
      setLoading(false);
    }
  }

  async function fetchStorageStats() {
    try {
      const stats = await fileService.getStorageStats();
      setStorageStats(stats);
    } catch (error) {
      console.error('Failed to fetch storage stats');
    }
  }

  async function handleDelete(fileId) {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await fileService.deleteFile(fileId);
        toast.success('File deleted');
        fetchFiles();
        fetchStorageStats();
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  }

  async function handleDownload(fileId, fileName) {
    try {
      const blob = await fileService.downloadFile(fileId);
      downloadFile(blob, fileName);
    } catch (error) {
      toast.error('Download failed');
    }
  }

  async function handleView(fileId) {
    try {
      const blob = await fileService.downloadFile(fileId);
      viewFile(blob);
    } catch (error) {
      toast.error('Preview failed');
    }
  }

  async function handleCopyLink(fileId) {
    try {
      const response = await fileService.createPublicLink(fileId);
      await navigator.clipboard.writeText(response.url);
      toast.success('Share link copied');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not create share link');
    }
  }

  useEffect(() => {
    fetchFiles();
    fetchStorageStats();
  }, []);

  useEffect(() => {
    if (location.state?.openUpload) {
      window.setTimeout(open, 250);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate, open]);

  const filteredFiles = files.filter((file) =>
    file.originalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const storagePercentage = storageStats
    ? Math.round((storageStats.used / storageStats.limit) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 dark:text-slate-100">Personal Drive</h1>

        {/* Storage Stats */}
        {storageStats && (
          <div className="card p-6 mb-6">
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-700 dark:text-slate-200">Storage Usage</span>
              <span className="text-gray-600 dark:text-slate-400">
                {formatFileSize(storageStats.used)} / {formatFileSize(storageStats.limit)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-slate-800">
              <div
                className="bg-cyan-700 h-2 rounded-full transition-all duration-300"
                style={{ width: `${storagePercentage}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`card p-12 mb-6 border-2 border-dashed text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-cyan-600 bg-cyan-50 dark:bg-cyan-950/30' : 'border-gray-300 dark:border-slate-700'
          }`}
        >
          <input {...getInputProps()} />
          <Upload size={48} className="mx-auto mb-4 text-cyan-700 dark:text-cyan-300" />
          <p className="text-lg font-medium text-gray-900 mb-2 dark:text-slate-100">
            {isDragActive ? 'Drop your files here' : 'Drag and drop files here'}
          </p>
          <p className="text-gray-600 dark:text-slate-400">or click to select one or many files</p>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              open();
            }}
            className="btn-primary mt-5 inline-flex items-center gap-2"
          >
            <Upload size={18} />
            Choose files
          </button>
          {uploading && <p className="text-cyan-700 dark:text-cyan-300 mt-2">Uploading...</p>}
        </div>

        {/* Search Bar */}
        <div className="mb-6 relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Files List */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-600">Loading files...</div>
          ) : filteredFiles.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No files uploaded yet</div>
          ) : (
            <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead className="bg-gray-50 border-b dark:bg-slate-800 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-slate-200">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-slate-200">Size</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-slate-200">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-slate-200">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiles.map((file) => (
                    <tr key={file._id} className="border-b hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-800/70">
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-slate-100">
                        <div className="flex items-center gap-3">
                          <FileTypeIcon file={file} />
                          <span>{file.originalName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                        {formatFileSize(file.fileSize)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                        {formatDate(file.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleView(file._id)}
                          className="text-slate-600 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white mr-4"
                          title="View"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleDownload(file._id, file.originalName)}
                          className="text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200 mr-4"
                          title="Download"
                        >
                          <Download size={18} />
                        </button>
                        <button
                          onClick={() => handleCopyLink(file._id)}
                          className="text-green-700 hover:text-green-800 mr-4"
                          title="Copy share link"
                        >
                          <Link2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(file._id)}
                          className="text-red-600 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-gray-200 md:hidden dark:divide-slate-800">
              {filteredFiles.map((file) => (
                <div key={file._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <FileTypeIcon file={file} />
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-gray-900 dark:text-slate-100">{file.originalName}</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                        {formatFileSize(file.fileSize)} · {formatDate(file.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    <button onClick={() => handleView(file._id)} className="btn-secondary flex items-center justify-center" aria-label="View">
                      <Eye size={17} />
                    </button>
                    <button onClick={() => handleDownload(file._id, file.originalName)} className="btn-secondary flex items-center justify-center" aria-label="Download">
                      <Download size={17} />
                    </button>
                    <button onClick={() => handleCopyLink(file._id)} className="btn-secondary flex items-center justify-center" aria-label="Copy share link">
                      <Link2 size={17} />
                    </button>
                    <button onClick={() => handleDelete(file._id)} className="btn-danger flex items-center justify-center" aria-label="Delete">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonalDrive;
