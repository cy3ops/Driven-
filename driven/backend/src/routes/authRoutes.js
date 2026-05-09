const express = require('express');
const multer = require('multer');
const path = require('path');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const authController = require('../controllers/authController');
const env = require('../config/env');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, env.UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = `profile-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }

    cb(null, true);
  },
});

router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);
router.put('/profile-picture', authMiddleware, upload.single('profilePicture'), authController.updateProfilePicture);
router.put('/change-password', authMiddleware, authController.changePassword);

module.exports = router;
