const File = require('../models/File');
const User = require('../models/User');
const { updateUserStorageUsed, getStorageStats, canUploadFile } = require('../utils/storageHelper');
const { deleteFile, generateFileName, getFileCategory } = require('../utils/fileHelper');
const path = require('path');
const fs = require('fs');
const env = require('../config/env');

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    // Check storage before upload
    const canUpload = await canUploadFile(req.user.id, req.file.size);
    if (!canUpload) {
      // Delete uploaded file
      deleteFile(req.file.path);
      return res.status(413).json({ message: 'Storage limit exceeded' });
    }

    const fileName = generateFileName(req.file.originalname);
    const fileCategory = getFileCategory(req.file.mimetype);

    // Create file record
    const fileRecord = new File({
      owner: req.user.id,
      fileName,
      originalName: req.file.originalname,
      fileSize: req.file.size,
      fileType: path.extname(req.file.originalname),
      mimeType: req.file.mimetype,
      filePath: req.file.path,
      category: fileCategory,
    });

    await fileRecord.save();

    // Update user storage
    await updateUserStorageUsed(req.user.id, req.file.size);

    res.status(201).json({
      message: 'File uploaded successfully',
      file: {
        id: fileRecord._id,
        fileName: fileRecord.originalName,
        size: fileRecord.fileSize,
        type: fileRecord.fileType,
        category: fileRecord.category,
        uploadedAt: fileRecord.createdAt,
      },
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      deleteFile(req.file.path);
    }
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Error uploading file', error: error.message });
  }
};

exports.uploadFiles = async (req, res) => {
  const uploadedFiles = req.files || [];
  const savedFiles = [];

  try {
    if (uploadedFiles.length === 0) {
      return res.status(400).json({ message: 'No files provided' });
    }

    const totalSize = uploadedFiles.reduce((sum, file) => sum + file.size, 0);
    const canUpload = await canUploadFile(req.user.id, totalSize);

    if (!canUpload) {
      uploadedFiles.forEach((file) => deleteFile(file.path));
      return res.status(413).json({ message: 'Storage limit exceeded' });
    }

    for (const file of uploadedFiles) {
      const fileRecord = new File({
        owner: req.user.id,
        fileName: generateFileName(file.originalname),
        originalName: file.originalname,
        fileSize: file.size,
        fileType: path.extname(file.originalname),
        mimeType: file.mimetype,
        filePath: file.path,
        category: getFileCategory(file.mimetype),
      });

      await fileRecord.save();
      savedFiles.push(fileRecord);
    }

    await updateUserStorageUsed(req.user.id, totalSize);

    res.status(201).json({
      message: 'Files uploaded successfully',
      files: savedFiles.map((file) => ({
        id: file._id,
        fileName: file.originalName,
        size: file.fileSize,
        type: file.fileType,
        category: file.category,
        uploadedAt: file.createdAt,
      })),
    });
  } catch (error) {
    uploadedFiles.forEach((file) => deleteFile(file.path));

    for (const file of savedFiles) {
      await File.findByIdAndDelete(file._id);
    }

    console.error('Multiple upload error:', error);
    res.status(500).json({ message: 'Error uploading files', error: error.message });
  }
};

exports.listFiles = async (req, res) => {
  try {
    const { category, search, sortBy = '-createdAt', limit = 20, page = 1 } = req.query;

    const query = { owner: req.user.id, isDeleted: false };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.originalName = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    const files = await File.find(query)
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-filePath');

    const total = await File.countDocuments(query);

    res.json({
      files,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ message: 'Error listing files', error: error.message });
  }
};

exports.downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({
      _id: fileId,
      owner: req.user.id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Update download count and last accessed
    file.downloads += 1;
    file.lastAccessed = new Date();
    await file.save();

    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Error downloading file', error: error.message });
  }
};

exports.downloadPublicFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({
      _id: fileId,
      isPublic: true,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    file.downloads += 1;
    file.lastAccessed = new Date();
    await file.save();

    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error('Public download error:', error);
    res.status(500).json({ message: 'Error downloading file', error: error.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({
      _id: fileId,
      owner: req.user.id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Delete physical file
    deleteFile(file.filePath);

    // Mark as deleted
    file.isDeleted = true;
    file.deletedAt = new Date();
    await file.save();

    // Update user storage
    await updateUserStorageUsed(req.user.id, -file.fileSize);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting file', error: error.message });
  }
};

exports.renameFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({ message: 'New name is required' });
    }

    const file = await File.findOneAndUpdate(
      { _id: fileId, owner: req.user.id, isDeleted: false },
      { originalName: newName, updatedAt: new Date() },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json({ message: 'File renamed successfully', file });
  } catch (error) {
    console.error('Rename error:', error);
    res.status(500).json({ message: 'Error renaming file', error: error.message });
  }
};

exports.getStorageStats = async (req, res) => {
  try {
    const stats = await getStorageStats(req.user.id);
    res.json(stats);
  } catch (error) {
    console.error('Storage stats error:', error);
    res.status(500).json({ message: 'Error fetching storage stats', error: error.message });
  }
};

exports.shareFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { shareWith, accessLevel = 'view' } = req.body;

    if (!shareWith) {
      return res.status(400).json({ message: 'Share with user ID is required' });
    }

    if (!['view', 'edit'].includes(accessLevel)) {
      return res.status(400).json({ message: 'Invalid access level' });
    }

    const file = await File.findOne({
      _id: fileId,
      owner: req.user.id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if already shared
    const alreadyShared = file.sharedWith.some(share => share.userId.toString() === shareWith);
    if (alreadyShared) {
      return res.status(400).json({ message: 'File already shared with this user' });
    }

    file.sharedWith.push({ userId: shareWith, accessLevel });
    file.isShared = true;
    await file.save();

    res.json({ message: 'File shared successfully', file });
  } catch (error) {
    console.error('Share file error:', error);
    res.status(500).json({ message: 'Error sharing file', error: error.message });
  }
};

exports.createPublicLink = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({
      _id: fileId,
      owner: req.user.id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    file.isPublic = true;
    file.isShared = true;
    await file.save();

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    res.json({
      message: 'Share link created',
      url: `${baseUrl}/api/drive/public/${file._id}/download`,
    });
  } catch (error) {
    console.error('Create public link error:', error);
    res.status(500).json({ message: 'Error creating share link', error: error.message });
  }
};
