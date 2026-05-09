import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { fileService } from '../services/services';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, downloadFile } from '../utils/helpers';
import { Download, Trash2, Upload, Search } from 'lucide-react';
import Navigation from '../components/Navigation';
import FileTypeIcon from '../components/FileTypeIcon';

const PersonalDrive = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [storageStats, setStorageStats] = useState(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
  });

  async function handleDrop(acceptedFiles) {
    for (const file of acceptedFiles) {
      await uploadFile(file);
    }
  }

  async function uploadFile(file) {
    try {
      setUploading(true);
      await fileService.uploadFile(file);
      toast.success('File uploaded successfully');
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

  useEffect(() => {
    fetchFiles();
    fetchStorageStats();
  }, []);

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
          <p className="text-gray-600 dark:text-slate-400">or click to select files</p>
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
            <div className="overflow-x-auto">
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
                          onClick={() => handleDownload(file._id, file.originalName)}
                          className="text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200 mr-4"
                          title="Download"
                        >
                          <Download size={18} />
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
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonalDrive;
