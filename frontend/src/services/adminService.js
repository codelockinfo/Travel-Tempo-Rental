import axios from 'axios';
import { APP_CONFIG } from '../constants/appConfig';

const ADMIN_TOKEN_KEY = 'ht_admin_token';
const ADMIN_USER_KEY = 'ht_admin_user';

const adminClient = axios.create({
  baseURL: `${APP_CONFIG.apiBaseUrl}/admin`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

adminClient.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      clearAdminSession();
    }
    const message = error.response?.data?.message || error.message || 'Request failed';
    const err = new Error(message);
    err.status = status;
    return Promise.reject(err);
  }
);

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function getStoredAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(token, admin) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

// Auth
export function sendAdminOtp(email) {
  return adminClient.post('/auth/send-otp', { email });
}

export function verifyAdminOtp(email, otp) {
  return adminClient.post('/auth/verify-otp', { email, otp });
}

export function fetchAdminMe() {
  return adminClient.get('/auth/me');
}

// Dashboard
export function fetchAdminDashboard(range = 'all') {
  return adminClient.get('/dashboard', { params: { range } });
}

// Merchants (List, View, Add, Edit, Block/Unblock, Delete)
export function fetchAdminMerchants(params = {}) {
  return adminClient.get('/merchants', { params });
}

export function fetchAdminMerchantById(id) {
  return adminClient.get(`/merchants/${id}`);
}

export function createAdminMerchant(payload) {
  return adminClient.post('/merchants', payload);
}

export function updateAdminMerchant(id, payload) {
  return adminClient.patch(`/merchants/${id}`, payload);
}

export function updateAdminMerchantStatus(id, status) {
  return adminClient.patch(`/merchants/${id}/status`, { status });
}

export function deleteAdminMerchant(id) {
  return adminClient.delete(`/merchants/${id}`);
}

// Merchant Tempos (View, Add, Edit, Status, Delete)
export function fetchAdminTempoById(id) {
  return adminClient.get(`/tempos/${id}`);
}

export function createAdminMerchantTempo(merchantId, payload) {
  return adminClient.post(`/merchants/${merchantId}/tempos`, payload);
}

export function updateAdminTempo(id, payload) {
  return adminClient.patch(`/tempos/${id}`, payload);
}

export function updateAdminTempoStatus(id, status) {
  return adminClient.patch(`/tempos/${id}/status`, { status });
}

export function deleteAdminTempo(id) {
  return adminClient.delete(`/tempos/${id}`);
}

// Vehicle Types
export function fetchAdminVehicleTypes(params = {}) {
  return adminClient.get('/vehicle-types', { params });
}

export function createAdminVehicleType(payload) {
  return adminClient.post('/vehicle-types', payload);
}

export function updateAdminVehicleType(id, payload) {
  return adminClient.patch(`/vehicle-types/${id}`, payload);
}

export function updateAdminVehicleTypeStatus(id, status) {
  return adminClient.patch(`/vehicle-types/${id}/status`, { status });
}

export function deleteAdminVehicleType(id) {
  return adminClient.delete(`/vehicle-types/${id}`);
}

// Site Settings
export function fetchAdminSettings() {
  return adminClient.get('/settings');
}

export function updateAdminSettings(payload) {
  return adminClient.put('/settings', payload);
}

// Inquiries
export function fetchAdminInquiries(params = {}) {
  return adminClient.get('/inquiries', { params });
}

export function updateAdminInquiryStatus(id, status) {
  return adminClient.patch(`/inquiries/${id}/status`, { status });
}

export function deleteAdminInquiry(id) {
  return adminClient.delete(`/inquiries/${id}`);
}

// Customer Reviews
export function fetchAdminReviews(params = {}) {
  return adminClient.get('/reviews', { params });
}

export function updateAdminReviewStatus(id, status) {
  return adminClient.patch(`/reviews/${id}/status`, { status });
}

export function deleteAdminReview(id) {
  return adminClient.delete(`/reviews/${id}`);
}

// Blogs & Blog Categories
export function fetchAdminBlogs(params = {}) {
  return adminClient.get('/blogs', { params });
}

export function fetchAdminBlogById(id) {
  return adminClient.get(`/blogs/${id}`);
}

export function createAdminBlog(payload) {
  return adminClient.post('/blogs', payload);
}

export function updateAdminBlog(id, payload) {
  return adminClient.put(`/blogs/${id}`, payload);
}

export function deleteAdminBlog(id) {
  return adminClient.delete(`/blogs/${id}`);
}

export function fetchAdminBlogCategories() {
  return adminClient.get('/blogs/categories');
}

export function createAdminBlogCategory(payload) {
  return adminClient.post('/blogs/categories', payload);
}

export function uploadAdminBlogImage(image) {
  return adminClient.post('/blogs/upload-image', { image });
}

// Notifications
export function fetchAdminNotifications(params = {}) {
  return adminClient.get('/notifications', { params });
}

export function markAdminNotificationRead(id) {
  return adminClient.patch(`/notifications/${id}/read`);
}

export function markAllAdminNotificationsRead() {
  return adminClient.patch('/notifications/read-all');
}

// Programmatic Location SEO (State -> City -> Area) & Dynamic Footer
export function fetchAdminLocationDashboard() {
  return adminClient.get('/seo-location/dashboard');
}

export function syncAdminLocationSeo() {
  return adminClient.post('/seo-location/sync');
}

export function saveAdminLocationState(payload) {
  return payload?.id
    ? adminClient.put(`/seo-location/states/${payload.id}`, payload)
    : adminClient.post('/seo-location/states', payload);
}

export function deleteAdminLocationState(id) {
  return adminClient.delete(`/seo-location/states/${id}`);
}

export function saveAdminLocationCity(payload) {
  return payload?.id
    ? adminClient.put(`/seo-location/cities/${payload.id}`, payload)
    : adminClient.post('/seo-location/cities', payload);
}

export function deleteAdminLocationCity(id) {
  return adminClient.delete(`/seo-location/cities/${id}`);
}

export function saveAdminLocationArea(payload) {
  return payload?.id
    ? adminClient.put(`/seo-location/areas/${payload.id}`, payload)
    : adminClient.post('/seo-location/areas', payload);
}

export function deleteAdminLocationArea(id) {
  return adminClient.delete(`/seo-location/areas/${id}`);
}

export function saveAdminFooterAndSeoTemplates(payload) {
  return adminClient.put('/seo-location/footer-config', payload);
}
