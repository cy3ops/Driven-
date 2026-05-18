const express = require('express');
const multer = require('multer');
const path = require('path');
const { authMiddleware } = require('../middleware/auth');
const fileController = require('../controllers/fileController');
const env = require('../config/env');
const { getUploadDirectory } = require('../utils/fileHelper');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, getUploadDirectory());
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_SIZE },
});

router.get('/public/:fileId/download', fileController.downloadPublicFile);

// All routes require authentication
router.use(authMiddleware);

// File operations
router.post('/upload', upload.single('file'), fileController.uploadFile);
router.post('/upload-multiple', upload.array('files', 10), fileController.uploadFiles);
router.get('/list', fileController.listFiles);
router.get('/:fileId/download', fileController.downloadFile);
router.delete('/:fileId', fileController.deleteFile);
router.put('/:fileId/rename', fileController.renameFile);
router.post('/:fileId/share', fileController.shareFile);
router.post('/:fileId/public-link', fileController.createPublicLink);

// Storage management
router.get('/stats/storage', fileController.getStorageStats);

module.exports = router;
