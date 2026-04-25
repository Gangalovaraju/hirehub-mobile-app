import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Base URL: update to your server IP ────────────────────────
// For Android emulator:  http://10.0.2.2:8080/api
// For physical device:   http://YOUR_LAN_IP:8080/api
// For iOS simulator:     http://localhost:8080/api
export const BASE_URL = 'http://192.168.1.37:8080/api';

const API: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor – attach JWT
API.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem('hh_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor – handle 401
API.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.multiRemove(['hh_token', 'hh_user']);
      // Navigation reset is handled in the auth slice
    }
    return Promise.reject(err);
  },
);

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  register:       (data: any) => API.post('/auth/register', data),
  login:          (data: any) => API.post('/auth/login', data),
  getMe:          ()          => API.get('/auth/me'),
  updateProfile:  (data: any) => API.put('/auth/profile', data),
  changePassword: (data: any) => API.put('/auth/change-password', data),
};

// ── Extended Profile ──────────────────────────────────────────
export const profileAPI = {
  getMyProfile:     ()           => API.get('/profile/me'),
  getProfile:       (userId: number) => API.get(`/profile/${userId}`),
  updateExtended:   (data: any)  => API.put('/profile', data),
  addExperience:    (data: any)  => API.post('/profile/experience', data),
  deleteExperience: (id: number) => API.delete(`/profile/experience/${id}`),
  addEducation:     (data: any)  => API.post('/profile/education', data),
  deleteEducation:  (id: number) => API.delete(`/profile/education/${id}`),
  replaceSkills:    (skills: any[]) => API.put('/profile/skills', skills),
  addResume:        (data: any)  => API.post('/profile/resume', data),
  setPrimaryResume: (id: number) => API.put(`/profile/resume/${id}/primary`),
  deleteResume:     (id: number) => API.delete(`/profile/resume/${id}`),
};

// ── File Upload ───────────────────────────────────────────────
export const uploadAPI = {
  uploadResume: (fileUri: string, fileName: string, mimeType: string) => {
    const fd = new FormData();
    fd.append('file', { uri: fileUri, name: fileName, type: mimeType } as any);
    fd.append('name', fileName.replace('.pdf', ''));
    return API.post('/upload/resume', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadAvatar: (fileUri: string, fileName: string, mimeType: string) => {
    const fd = new FormData();
    fd.append('file', { uri: fileUri, name: fileName, type: mimeType } as any);
    return API.post('/upload/avatar', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ── Jobs ──────────────────────────────────────────────────────
export const jobsAPI = {
  search:  (params: any) => API.get('/jobs', { params }),
  getById: (id: number)  => API.get(`/jobs/${id}`),
  post:    (data: any)   => API.post('/jobs', data),
  update:  (id: number, d: any) => API.put(`/jobs/${id}`, d),
  delete:  (id: number)  => API.delete(`/jobs/${id}`),
  myJobs:  ()            => API.get('/jobs/my'),
};

// ── Applications ──────────────────────────────────────────────
export const appsAPI = {
  apply:          (data: any)    => API.post('/applications', data),
  myApplications: (silent = false) => API.get('/applications/my'),
  forJob:         (jobId: number)  => API.get(`/applications/job/${jobId}`),
  allCandidates:  ()               => API.get('/applications/recruiter/all'),
  updateStatus:   (id: number, data: any) => API.put(`/applications/${id}/status`, data),
  withdraw:       (id: number)   => API.delete(`/applications/${id}`),
  adminStats:     ()             => API.get('/applications/admin/stats'),
};

// ── Saved Jobs ────────────────────────────────────────────────
export const savedJobsAPI = {
  list:   ()             => API.get('/saved-jobs'),
  save:   (jobId: number) => API.post(`/saved-jobs/${jobId}`),
  unsave: (jobId: number) => API.delete(`/saved-jobs/${jobId}`),
};

// ── Companies ─────────────────────────────────────────────────
export const companyAPI = {
  search:      (q: string) => API.get('/companies', { params: { q } }),
  getById:     (id: number) => API.get(`/companies/${id}`),
  create:      (data: any)  => API.post('/companies', data),
  update:      (id: number, d: any) => API.put(`/companies/${id}`, d),
  joinCompany: (id: number) => API.put(`/companies/${id}/join`),
};

// ── Notifications ─────────────────────────────────────────────
export const notifAPI = {
  list:        ()             => API.get('/notifications'),
  unreadCount: ()             => API.get('/notifications/unread-count'),
  markAllRead: ()             => API.put('/notifications/read-all'),
  markRead:    (id: number)   => API.put(`/notifications/${id}/read`),
};

// ── Messages ──────────────────────────────────────────────────
export const messageAPI = {
  conversations: ()               => API.get('/messages/conversations'),
  thread:        (userId: number) => API.get(`/messages/thread/${userId}`),
  send:          (userId: number, body: string) => API.post(`/messages/send/${userId}`, { body }),
};

// ── Recommendations ───────────────────────────────────────────
export const recommendAPI = {
  get:        (limit = 10) => API.get('/recommendations', { params: { limit } }),
  matchScore: (jobId: number) => API.get(`/recommendations/match-score/${jobId}`),
};

// ── Admin ─────────────────────────────────────────────────────
export const adminAPI = {
  stats:          ()             => API.get('/admin/stats'),
  allUsers:       ()             => API.get('/admin/users'),
  allJobs:        ()             => API.get('/admin/jobs'),
  deactivateUser: (id: number)   => API.put(`/admin/users/${id}/deactivate`),
  activateUser:   (id: number)   => API.put(`/admin/users/${id}/activate`),
  userGrowth:     ()             => API.get('/admin/growth'),
  closeJob:       (id: number)   => API.put(`/admin/jobs/${id}/close`),
};

// ── Recruiter Candidate Search ────────────────────────────────
export const recruiterAPI = {
  searchCandidates: (params: any) => API.get('/recruiter/candidates/search', { params }),
};

export default API;
