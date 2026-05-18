const mongoose = require('mongoose');

const sharedResourceSchema = new mongoose.Schema({
  lecturer: {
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
  title: {
    type: String,
    required: [true, 'Title is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  courseCode: String,
  courseTitle: {
    type: String,
    trim: true,
  },
  faculty: {
    type: String,
    trim: true,
  },
  programme: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    enum: ['lecture', 'assignment', 'reading', 'resource', 'announcement', 'other'],
    default: 'resource',
  },
  tags: [String],
  downloads: {
    type: Number,
    default: 0,
  },
  importedBy: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      importedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  isActive: {
    type: Boolean,
    default: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
  expiryDate: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster queries
sharedResourceSchema.index({ lecturer: 1, createdAt: -1 });
sharedResourceSchema.index({ courseCode: 1 });
sharedResourceSchema.index({ courseTitle: 1 });
sharedResourceSchema.index({ category: 1 });
sharedResourceSchema.index({ faculty: 1 });
sharedResourceSchema.index({ programme: 1 });

module.exports = mongoose.model('SharedResource', sharedResourceSchema);
