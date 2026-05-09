const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  surname: {
    type: String,
    trim: true,
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
  },
  lastName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false, // Don't include password by default
  },
  role: {
    type: String,
    enum: ['student', 'lecturer', 'admin'],
    default: 'student',
  },
  faculty: {
    type: String,
    trim: true,
  },
  department: {
    type: String,
    trim: true,
  },
  programme: {
    type: String,
    trim: true,
  },
  storageUsed: {
    type: Number,
    default: 0,
  },
  storageLimit: {
    type: Number,
    default: 0, // Will be set based on role
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verificationToken: String,
  verificationTokenExpiry: Date,
  profilePicture: String,
  bio: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: Date,
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Set storage limit based on role
userSchema.pre('save', function(next) {
  if (this.isNew) {
    const env = require('../config/env');
    if (this.role === 'lecturer') {
      this.storageLimit = env.LECTURER_STORAGE_LIMIT;
    } else {
      this.storageLimit = env.STUDENT_STORAGE_LIMIT;
    }
  }
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get full name
userSchema.methods.getFullName = function() {
  return [this.surname, this.firstName, this.lastName].filter(Boolean).join(' ');
};

// Get available storage
userSchema.methods.getAvailableStorage = function() {
  return this.storageLimit - this.storageUsed;
};

module.exports = mongoose.model('User', userSchema);
