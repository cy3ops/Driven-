const User = require('../models/User');
const env = require('../config/env');

const canUploadFile = async (userId, fileSize) => {
  const user = await User.findById(userId);
  if (!user) return false;

  const availableStorage = user.storageLimit - user.storageUsed;
  return fileSize <= availableStorage;
};

const updateUserStorageUsed = async (userId, sizeChange) => {
  try {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const newStorageUsed = user.storageUsed + sizeChange;
    if (newStorageUsed < 0) {
      throw new Error('Storage used cannot be negative');
    }

    if (newStorageUsed > user.storageLimit) {
      throw new Error('Storage limit exceeded');
    }

    user.storageUsed = newStorageUsed;
    await user.save();
    return user;
  } catch (error) {
    throw error;
  }
};

const getStorageStats = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  return {
    used: user.storageUsed,
    limit: user.storageLimit,
    available: user.storageLimit - user.storageUsed,
    percentageUsed: Math.round((user.storageUsed / user.storageLimit) * 100),
  };
};

module.exports = {
  canUploadFile,
  updateUserStorageUsed,
  getStorageStats,
};
