const User = require('../models/User');
const { generateToken, generateRefreshToken } = require('../utils/jwt');
const env = require('../config/env');

const passwordPolicyMessage = 'Password must be at least 6 characters and include uppercase, lowercase, number, and special character';

const isStrongPassword = (password) => {
  return (
    typeof password === 'string' &&
    password.length >= 6 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

const getStorageLimitForRole = (role) => {
  return role === 'lecturer' ? env.LECTURER_STORAGE_LIMIT : env.STUDENT_STORAGE_LIMIT;
};

const applyStorageLimit = (user) => {
  const expectedLimit = getStorageLimitForRole(user.role);

  if (user.storageLimit !== expectedLimit) {
    user.storageLimit = expectedLimit;
  }

  return user;
};

const syncStorageLimit = async (user) => {
  applyStorageLimit(user);
  await user.save({ validateModifiedOnly: true });
  return user;
};

const serializeUser = (user) => ({
  id: user._id,
  surname: user.surname,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  faculty: user.faculty,
  department: user.department,
  programme: user.programme,
  profilePicture: user.profilePicture,
  bio: user.bio,
  storageUsed: user.storageUsed,
  storageLimit: user.storageLimit,
  isVerified: user.isVerified,
});

exports.register = async (req, res) => {
  try {
    const { surname, firstName, lastName, email, password, role, faculty, department, programme } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    // Validate required fields
    if (!surname || !firstName || !normalizedEmail || !password || !faculty || !programme) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: passwordPolicyMessage });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Validate role
    if (role && !['student', 'lecturer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Create new user
    const user = new User({
      surname,
      firstName,
      lastName,
      email: normalizedEmail,
      password,
      role: role || 'student',
      faculty,
      department,
      programme,
    });

    await user.save();

    // Generate tokens
    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      user: serializeUser(user),
      token,
      refreshToken,
    });
  } catch (error) {
    console.error('Registration error:', error);

    if (error.name === 'ValidationError') {
      const message = Object.values(error.errors)
        .map((validationError) => validationError.message)
        .join(', ');

      return res.status(400).json({ message });
    }

    if (error.code === 11000) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    res.status(500).json({ message: 'Error registering user', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is inactive' });
    }

    // Update last login and storage limit in one write for faster login.
    user.lastLogin = new Date();
    applyStorageLimit(user);
    await user.save({ validateModifiedOnly: true });

    // Generate tokens
    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);

    res.json({
      message: 'Login successful',
      user: serializeUser(user),
      token,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await syncStorageLimit(user);

    res.json({ user: serializeUser(user) });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { surname, firstName, lastName, bio, faculty, department, programme } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        surname: surname || undefined,
        firstName: firstName || undefined,
        lastName: lastName ?? undefined,
        bio: bio ?? undefined,
        faculty: faculty ?? undefined,
        department: department ?? undefined,
        programme: programme ?? undefined,
        updatedAt: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: serializeUser(user),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({ message: passwordPolicyMessage });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!await user.matchPassword(currentPassword)) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Error changing password', error: error.message });
  }
};

exports.updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Profile picture is required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        profilePicture: `/uploads/${req.file.filename}`,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile picture updated successfully',
      user: serializeUser(user),
    });
  } catch (error) {
    console.error('Update profile picture error:', error);
    res.status(500).json({ message: 'Error updating profile picture', error: error.message });
  }
};
