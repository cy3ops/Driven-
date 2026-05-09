const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileName: {
    type: String,
    required: [true, 'File name is required'],
  },
  originalName: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  fileType: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  isShared: {
    type: Boolean,
    default: false,
  },
  sharedWith: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      accessLevel: {
        type: String,
        enum: ['view', 'edit'],
        default: 'view',
      },
      sharedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  isPublic: {
    type: Boolean,
    default: false,
  },
  description: String,
  tags: [String],
  category: {
    type: String,
    enum: ['document', 'image', 'video', 'audio', 'archive', 'other'],
    default: 'other',
  },
  versions: [
    {
      version: Number,
      uploadedAt: Date,
      fileSize: Number,
      filePath: String,
      uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    },
  ],
  downloads: {
    type: Number,
    default: 0,
  },
  lastAccessed: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
});

// Index for faster queries
fileSchema.index({ owner: 1, createdAt: -1 });
fileSchema.index({ isShared: 1 });
fileSchema.index({ category: 1 });

module.exports = mongoose.model('File', fileSchema);
