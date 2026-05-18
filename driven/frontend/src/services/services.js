import apiClient from './api';

/* =========================
   AUTH SERVICE
========================= */
export const authService = {
  register: async (userData) => {
    const response = await apiClient.post('/api/auth/register', userData);
    return response.data;
  },

  login: async (email, password) => {
    const response = await apiClient.post('/api/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get('/api/auth/profile');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await apiClient.put('/api/auth/profile', profileData);
    return response.data;
  },

  updateProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);

    const response = await apiClient.put(
      '/api/auth/profile-picture',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );

    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await apiClient.put('/api/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};

/* =========================
   FILE SERVICE
========================= */
export const fileService = {
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/api/drive/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  },

  uploadFiles: async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const response = await apiClient.post('/api/drive/upload-multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  },

  listFiles: async (params = {}) => {
    const response = await apiClient.get('/api/drive/list', { params });
    return response.data;
  },

  downloadFile: async (fileId) => {
    const response = await apiClient.get(
      `/api/drive/${fileId}/download`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  deleteFile: async (fileId) => {
    const response = await apiClient.delete(`/api/drive/${fileId}`);
    return response.data;
  },

  renameFile: async (fileId, newName) => {
    const response = await apiClient.put(
      `/api/drive/${fileId}/rename`,
      { newName }
    );
    return response.data;
  },

  getStorageStats: async () => {
    const response = await apiClient.get('/api/drive/stats/storage');
    return response.data;
  },

  shareFile: async (fileId, shareWith, accessLevel = 'view') => {
    const response = await apiClient.post(
      `/api/drive/${fileId}/share`,
      { shareWith, accessLevel }
    );
    return response.data;
  },

  createPublicLink: async (fileId) => {
    const response = await apiClient.post(`/api/drive/${fileId}/public-link`);
    return response.data;
  },
};

/* =========================
   SHARED RESOURCE SERVICE
========================= */
export const sharedResourceService = {
  listResources: async (params = {}) => {
    const response = await apiClient.get('/api/shared/list', { params });
    return response.data;
  },

  getResourceDetails: async (resourceId) => {
    const response = await apiClient.get(`/api/shared/${resourceId}`);
    return response.data;
  },

  getLecturerProfile: async (lecturerId) => {
    const response = await apiClient.get(
      `/api/shared/lecturer/${lecturerId}`
    );
    return response.data;
  },

  downloadResource: async (resourceId) => {
    const response = await apiClient.get(
      `/api/shared/${resourceId}/download`,
      { responseType: 'blob' }
    );
    return response.data;
  },

  uploadResource: async (file, resourceData) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', resourceData.title);
    formData.append('description', resourceData.description);
    formData.append('courseCode', resourceData.courseCode);
    formData.append('courseTitle', resourceData.courseTitle || '');
    formData.append('faculty', resourceData.faculty || '');
    formData.append('programme', resourceData.programme || '');
    formData.append('category', resourceData.category);

    const response = await apiClient.post(
      '/api/shared/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );

    return response.data;
  },

  importResource: async (resourceId) => {
    const response = await apiClient.post(
      `/api/shared/${resourceId}/import`
    );
    return response.data;
  },

  suggestResources: async (params = {}) => {
    const response = await apiClient.get('/api/shared/suggest', {
      params,
    });
    return response.data;
  },

  deleteResource: async (resourceId) => {
    const response = await apiClient.delete(
      `/api/shared/${resourceId}`
    );
    return response.data;
  },
};
