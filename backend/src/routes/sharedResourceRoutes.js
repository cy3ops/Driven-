const express = require('express');
const multer = require('multer');
const path = require('path');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const sharedResourceController = require('../controllers/sharedResourceController');
const env = require('../config/env');
const { getUploadDirectory } = require('../utils/fileHelper');

const router = express.Router();

// Configure multer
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

// Public routes - anyone can list and download resources
router.get('/list', sharedResourceController.listResources);
router.get('/suggest', sharedResourceController.suggestResources);
router.get('/lecturer/:lecturerId', sharedResourceController.getLecturerProfile);
router.get('/:resourceId', sharedResourceController.getResourceDetails);
router.get('/:resourceId/download', sharedResourceController.downloadResource);

// Protected routes
router.use(authMiddleware);

// Students and lecturers can import resources
router.post('/:resourceId/import', sharedResourceController.importResource);

// Any authenticated user can share resources
router.post('/upload', upload.single('file'), sharedResourceController.uploadResource);
router.delete('/:resourceId', sharedResourceController.deleteResource);

module.exports = router;
