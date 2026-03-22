// services/api.js
// Central API configuration using Axios
// All backend calls go through this file

import axios from 'axios';

// Base URL of your Spring Boot backend
const BASE_URL = 'http://localhost:8086';

// Create axios instance with default config
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Important for CORS with credentials
});

// --- REQUEST INTERCEPTOR ---
// Automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- RESPONSE INTERCEPTOR ---
// Handle 401 (unauthorized) globally - redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH ====================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  signup: (userData) => api.post('/auth/signup', userData),
};

// ==================== EMPLOYEES (HR ONLY) ====================
export const employeeAPI = {
  getAll: (params) => api.get('/api/hr/employees', { params }),
  getById: (id) => api.get(`/api/hr/employees/${id}`),
  getByEmail: (email) => api.get(`/api/hr/employees/email/${email}`),
  create: (data) => api.post('/api/hr/employees', data),
  update: (id, data) => api.put(`/api/hr/employees/${id}`, data),
  updatePerformance: (id, performanceRating, attendanceRate) => {
    const params = {};
    if (performanceRating !== undefined && performanceRating !== '') params.performanceRating = performanceRating;
    if (attendanceRate    !== undefined && attendanceRate    !== '') params.attendanceRate    = attendanceRate;
    return api.patch(`/api/hr/employees/${id}/performance`, null, { params });
  },
  getSuggestedAttendance: (id) => api.get(`/api/hr/employees/${id}/suggested-attendance`),
  delete: (id) => api.delete(`/api/hr/employees/${id}`),
};

// ==================== EMPLOYEE PROFILE ====================
export const profileAPI = {
  getProfile: () => api.get('/api/employee/profile'),
  updateProfile: (data) => api.put('/api/employee/update-profile', data),
};

// ==================== ATTENDANCE ====================
export const attendanceAPI = {
  // Employee attendance
  checkIn: () => api.post('/employee/attendance/checkin'),
  checkOut: () => api.post('/employee/attendance/checkout'),
  getHistory: (params) => api.get('/employee/attendance/history', { params }),
  
  // HR attendance management
  hrAnomalyCheck: (data) => api.post('/hr/attendance/anomaly-check', data),
  quickAnomalyCheck: () => api.get('/hr/attendance/anomaly-check/quick'),
  
  // AI-powered attendance analytics
  predictAttendance: (data) => api.post('/api/hr/ai/attendance/predict', data),
  getHrAlerts: () => api.get('/api/hr/ai/attendance/hr-alerts'),
  getAttendanceStats: () => api.get('/api/hr/ai/attendance/stats'),
};

// ==================== LEAVE REQUESTS ====================
export const leaveAPI = {
  // Employee leave requests
  submit: (data) => api.post('/api/employee/leave/request', data),
  getMyRequests: () => api.get('/api/employee/leave/my-requests'),
  getById: (id) => api.get(`/api/employee/leave/request/${id}`),
  
  // HR leave management
  getPending: () => api.get('/api/hr/leave/pending'),
  getAll: () => api.get('/api/hr/leave/all'),
  getHRById: (id) => api.get(`/api/hr/leave/request/${id}`),
  approveReject: (id, data) => api.put(`/api/hr/leave/request/${id}/approve`, data),
};

// ==================== AI ANALYTICS ====================
export const analyticsAPI = {
  // Department AI
  predictDepartment: (data) => api.post('/api/hr/ai/predict-department', data),
  
  // Employee Performance AI
  predictPerformance: (data) => api.post('/api/hr/ai/employee_perform/predict-performance', data),
  
  // Attendance AI
  getAttendanceStats: () => api.get('/api/hr/ai/attendance/stats'),
  getHrAlerts: () => api.get('/api/hr/ai/attendance/hr-alerts'),
  checkAttendanceAnomalies: (dateRange) => api.post('/hr/attendance/anomaly-check', dateRange),
};

// ==================== HR ONBOARDING ====================
export const onboardingAPI = {
  getUnassigned: () => api.get('/api/hr/onboarding/unassigned'),
  assignEmployee: (employeeId) => api.post(`/api/hr/onboarding/assign/${employeeId}`),
  getMyEmployees: () => api.get('/api/hr/my-employees'),
};

// ==================== DASHBOARD ====================
export const dashboardAPI = {
  getStats: () => api.get('/api/hr/dashboard/stats'),
};

// ==================== CHAT ====================
export const chatAPI = {
  getMessages: (withUserId) => api.get('/api/chat/messages', { params: { with: withUserId } }),
  send: (receiverId, content) => api.post('/api/chat/send', { receiverId, content }),
  getUnread: () => api.get('/api/chat/unread'),
  getCounterpart: () => api.get('/api/chat/counterpart'),
};

export default api;
