import apiClient from './api';

export const authService = {
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await apiClient.put('/auth/profile', profileData);
    return response.data;
  },

  updateProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);

    const response = await apiClient.put('/auth/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await apiClient.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

export const fileService = {
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/drive/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  listFiles: async (params = {}) => {
    const response = await apiClient.get('/drive/list', { params });
    return response.data;
  },

  downloadFile: async (fileId) => {
    const response = await apiClient.get(`/drive/${fileId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  deleteFile: async (fileId) => {
    const response = await apiClient.delete(`/drive/${fileId}`);
    return response.data;
  },

  renameFile: async (fileId, newName) => {
    const response = await apiClient.put(`/drive/${fileId}/rename`, { newName });
    return response.data;
  },

  getStorageStats: async () => {
    const response = await apiClient.get('/drive/stats/storage');
    return response.data;
  },

  shareFile: async (fileId, shareWith, accessLevel = 'view') => {
    const response = await apiClient.post(`/drive/${fileId}/share`, {
      shareWith,
      accessLevel,
    });
    return response.data;
  },
};

export const sharedResourceService = {
  listResources: async (params = {}) => {
    const response = await apiClient.get('/shared/list', { params });
    return response.data;
  },

  getResourceDetails: async (resourceId) => {
    const response = await apiClient.get(`/shared/${resourceId}`);
    return response.data;
  },

  getLecturerProfile: async (lecturerId) => {
    const response = await apiClient.get(`/shared/lecturer/${lecturerId}`);
    return response.data;
  },

  downloadResource: async (resourceId) => {
    const response = await apiClient.get(`/shared/${resourceId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  uploadResource: async (file, resourceData) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', resourceData.title);
    formData.append('description', resourceData.description);
    formData.append('courseCode', resourceData.courseCode);
    formData.append('category', resourceData.category);

    const response = await apiClient.post('/shared/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  importResource: async (resourceId) => {
    const response = await apiClient.post(`/shared/${resourceId}/import`);
    return response.data;
  },

  suggestResources: async (params = {}) => {
    const response = await apiClient.get('/shared/suggest', { params });
    return response.data;
  },

  deleteResource: async (resourceId) => {
    const response = await apiClient.delete(`/shared/${resourceId}`);
    return response.data;
  },
};
