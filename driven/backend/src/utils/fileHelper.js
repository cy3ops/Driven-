const fs = require('fs');
const path = require('path');
const env = require('../config/env');

const getUploadDirectory = () => {
  if (path.isAbsolute(env.UPLOAD_DIR)) {
    return env.UPLOAD_DIR;
  }

  return path.join(__dirname, '../../', env.UPLOAD_DIR);
};

const createUploadDirectory = () => {
  const uploadDir = getUploadDirectory();
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  return uploadDir;
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

const getFileCategory = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('word')) {
    return 'document';
  }
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('archive')) {
    return 'archive';
  }
  return 'other';
};

const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  const ext = path.extname(originalName);
  const name = path.basename(originalName, ext);
  return `${name}_${timestamp}_${random}${ext}`;
};

const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

const getFileStats = (filePath) => {
  try {
    return fs.statSync(filePath);
  } catch (error) {
    console.error('Error getting file stats:', error);
    return null;
  }
};

module.exports = {
  createUploadDirectory,
  getUploadDirectory,
  formatFileSize,
  getFileCategory,
  generateFileName,
  deleteFile,
  getFileStats,
};
