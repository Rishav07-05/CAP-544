import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'lpu_hooks_token';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:5000/api',
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('lpu-hooks:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export const authService = {
  register: (payload) => api.post('/auth/register', payload),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
};

export const postService = {
  getPublicLanding: () => api.get('/posts/public/landing'),
  getCampusLive: () => api.get('/posts/public/campus-live'),
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  getMyCreated: () => api.get('/posts/my/created'),
  create: (formData) =>
    api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateStatus: (id, status) => api.patch(`/posts/${id}/status`, { status }),
  remove: (id) => api.delete(`/posts/${id}`),
};

export const bookmarkService = {
  add: (postId) => api.post(`/bookmarks/${postId}`),
  remove: (postId) => api.delete(`/bookmarks/${postId}`),
  getMy: () => api.get('/bookmarks/my'),
};

export const questionService = {
  getForPost: (postId) => api.get(`/questions/${postId}`),
  create: (postId, question) => api.post(`/questions/${postId}`, { question }),
  reply: (questionId, reply) => api.patch(`/questions/${questionId}/reply`, { reply }),
  remove: (questionId) => api.delete(`/questions/${questionId}`),
};

export const registrationService = {
  join: (postId) => api.post(`/registrations/${postId}`),
  leave: (postId) => api.delete(`/registrations/${postId}`),
  getMy: () => api.get('/registrations/my'),
  getForPost: (postId) => api.get(`/registrations/${postId}`),
};

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (formData) =>
    api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const teammateService = {
  discover: (params) => api.get('/teammates/discover', { params }),
  getRequests: () => api.get('/teammates/requests'),
  sendRequest: (payload) => api.post('/teammates/requests', payload),
  respondToRequest: (requestId, status) =>
    api.patch(`/teammates/requests/${requestId}`, { status }),
  cancelRequest: (requestId) => api.delete(`/teammates/requests/${requestId}`),
};

export const checkInService = {
  generateQR: (postId) => api.post(`/check-in/${postId}/generate`),
  getAttendance: (postId) => api.get(`/check-in/${postId}/attendance`),
  getPreview: (token) => api.get(`/check-in/${token}`),
  submitCheckIn: (token) => api.post(`/check-in/${token}`),
};

export const passportService = {
  getMyPassport: () => api.get('/passport/me'),
  createProject: (payload) => api.post('/passport/projects', payload),
  updateProject: (projectId, payload) => api.put(`/passport/projects/${projectId}`, payload),
  deleteProject: (projectId) => api.delete(`/passport/projects/${projectId}`),
};

export const matchingService = {
  getRecommendedActivities: (limit = 8) =>
    api.get('/matching/activities', { params: { limit } }),
  getRecommendedTeammates: (limit = 8) =>
    api.get('/matching/teammates', { params: { limit } }),
};

export default api;
