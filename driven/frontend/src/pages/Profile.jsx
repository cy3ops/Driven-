import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/services';
import toast from 'react-hot-toast';
import { Camera, Eye, EyeOff, LogOut, Save, User } from 'lucide-react';
import Navigation from '../components/Navigation';
import { FACULTIES, getProgrammesForFaculty } from '../utils/academicData';

const passwordRules = [
  { id: 'length', label: '6+ characters', test: (value) => value.length >= 6 },
  { id: 'upper', label: 'Uppercase', test: (value) => /[A-Z]/.test(value) },
  { id: 'lower', label: 'Lowercase', test: (value) => /[a-z]/.test(value) },
  { id: 'number', label: 'Number', test: (value) => /\d/.test(value) },
  { id: 'symbol', label: 'Symbol', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

const isStrongPassword = (value) => passwordRules.every((rule) => rule.test(value));

const getAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;

  const apiBase =
    process.env.REACT_APP_API_BASE_URL || 'https://project-driven.onrender.com/api';
  return `${apiBase.replace(/\/api\/?$/, '')}${path}`;
};

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [passwordVisibility, setPasswordVisibility] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [formData, setFormData] = useState({
    surname: user?.surname || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    bio: user?.bio || '',
    faculty: user?.faculty || '',
    department: user?.department || '',
    programme: user?.programme || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'faculty' ? { programme: '', department: '' } : {}),
      ...(name === 'programme' ? { department: value } : {}),
    }));
  };

  const availableProgrammes = getProgrammesForFaculty(formData.faculty);

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }

    setUploadingPicture(true);

    try {
      const response = await authService.updateProfilePicture(file);
      updateUser(response.user);
      toast.success('Profile picture updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile picture');
    } finally {
      setUploadingPicture(false);
      e.target.value = '';
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authService.updateProfile(formData);
      updateUser(response.user);
      toast.success('Profile updated successfully');
      setEditMode(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (!isStrongPassword(passwordData.newPassword)) {
      toast.error('Password must include uppercase, lowercase, number, and symbol');
      return;
    }

    setLoading(true);

    try {
      await authService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navigation />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-700">Account</p>
          <h1 className="text-3xl font-bold text-slate-950 dark:text-slate-100">Profile Settings</h1>
        </div>

        <div className="grid lg:grid-cols-[320px_1fr] gap-6">
          <div className="card p-6 h-fit">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="h-32 w-32 overflow-hidden rounded-full bg-slate-200 border-4 border-white shadow-lg dark:bg-slate-800 dark:border-slate-700">
                  {user?.profilePicture ? (
                    <img
                      src={getAssetUrl(user.profilePicture)}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-500">
                      <User size={52} />
                    </div>
                  )}
                </div>
                <label className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-cyan-700 text-white shadow-lg hover:bg-cyan-800">
                  <Camera size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="hidden"
                    disabled={uploadingPicture}
                  />
                </label>
              </div>
              <h2 className="mt-5 text-xl font-bold text-slate-950 dark:text-slate-100">
                {[user?.surname, user?.firstName, user?.lastName].filter(Boolean).join(' ')}
              </h2>
              <p className="text-sm text-gray-500 dark:text-slate-400">{user?.email}</p>
              <span className="mt-4 rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold capitalize text-cyan-800">
                {user?.role}
              </span>
              {uploadingPicture && <p className="mt-3 text-sm text-gray-500">Uploading...</p>}
            </div>
          </div>

        {/* Profile Information */}
        <div>
        <div className="card p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100">Profile Information</h2>
            <button
              onClick={() => setEditMode(!editMode)}
              className={editMode ? 'btn-secondary' : 'btn-primary'}
            >
              {editMode ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editMode ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surname
                  </label>
                  <input
                    type="text"
                    name="surname"
                    value={formData.surname}
                    onChange={handleFormChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleFormChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name <span className="text-gray-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleFormChange}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Faculty
                </label>
                <select
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleFormChange}
                  className="input-field"
                >
                  <option value="">Choose faculty</option>
                  {FACULTIES.map((faculty) => (
                    <option key={faculty.name} value={faculty.name}>
                      {faculty.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleFormChange}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Programme
                </label>
                <select
                  name="programme"
                  value={formData.programme}
                  onChange={handleFormChange}
                  className="input-field"
                  disabled={!formData.faculty}
                >
                  <option value="">{formData.faculty ? 'Choose programme' : 'Choose faculty first'}</option>
                  {availableProgrammes.map((programme) => (
                    <option key={programme} value={programme}>
                      {programme}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleFormChange}
                  className="input-field"
                  rows="4"
                ></textarea>
              </div>

              <button type="submit" disabled={loading} className="btn-primary inline-flex items-center gap-2">
                <Save size={18} />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-600">Full Name</h3>
                <p className="text-gray-900 text-lg dark:text-slate-100">
                  {[user?.surname, user?.firstName, user?.lastName].filter(Boolean).join(' ')}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600">Email</h3>
                <p className="text-gray-900 dark:text-slate-100">{user?.email}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600">Faculty</h3>
                <p className="text-gray-900 dark:text-slate-100">{user?.faculty || 'Not specified'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600">Department</h3>
                <p className="text-gray-900 dark:text-slate-100">{user?.department || 'Not specified'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600">Programme</h3>
                <p className="text-gray-900 dark:text-slate-100">{user?.programme || 'Not specified'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600">Bio</h3>
                <p className="text-gray-900 dark:text-slate-100">{user?.bio || 'No bio added'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="card p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 dark:text-slate-100">Change Password</h2>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <PasswordInput
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                visible={passwordVisibility.currentPassword}
                onToggle={() => setPasswordVisibility((prev) => ({
                  ...prev,
                  currentPassword: !prev.currentPassword,
                }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <PasswordInput
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                visible={passwordVisibility.newPassword}
                onToggle={() => setPasswordVisibility((prev) => ({
                  ...prev,
                  newPassword: !prev.newPassword,
                }))}
              />
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {passwordRules.map((rule) => {
                  const passed = rule.test(passwordData.newPassword);
                  return (
                    <span
                      key={rule.id}
                      className={`rounded-md border px-2 py-1 text-xs font-medium ${
                        passed
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 bg-gray-50 text-gray-500'
                      }`}
                    >
                      {rule.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <PasswordInput
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                visible={passwordVisibility.confirmPassword}
                onToggle={() => setPasswordVisibility((prev) => ({
                  ...prev,
                  confirmPassword: !prev.confirmPassword,
                }))}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* Logout */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 dark:text-slate-100">Session</h2>
          <button
            onClick={handleLogout}
            className="btn-danger flex items-center gap-2"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
        </div>
        </div>
      </div>
    </div>
  );
};

const PasswordInput = ({ name, value, onChange, visible, onToggle }) => (
  <div className="relative">
    <input
      type={visible ? 'text' : 'password'}
      name={name}
      value={value}
      onChange={onChange}
      className="input-field pr-12"
      required
    />
    <button
      type="button"
      onClick={onToggle}
      className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-cyan-700"
      aria-label={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  </div>
);

export default Profile;
