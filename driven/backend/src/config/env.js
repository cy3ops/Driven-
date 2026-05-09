require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/driven',
  DNS_SERVERS: process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1',
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_key',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '7d',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret',
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '30d',
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 52428800, // 50MB
  MAX_FILES_PER_UPLOAD: parseInt(process.env.MAX_FILES_PER_UPLOAD) || 5,
  UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
  STORAGE_TYPE: process.env.STORAGE_TYPE || 'local',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  STUDENT_STORAGE_LIMIT: parseInt(process.env.STUDENT_STORAGE_LIMIT) || 5368709120, // 5GB
  LECTURER_STORAGE_LIMIT: parseInt(process.env.LECTURER_STORAGE_LIMIT) || 5368709120, // 5GB
};
