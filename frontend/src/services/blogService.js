import apiClient from './apiClient';
import { APP_CONFIG } from '../constants/appConfig';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

export function resolveBlogMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http') || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export function fetchPublicBlogs(params = {}) {
  return apiClient.get('/blogs', { params });
}

export function fetchBlogBySlug(slug) {
  return apiClient.get(`/blogs/by-slug/${encodeURIComponent(slug)}`);
}

export function fetchPublicBlogCategories() {
  return apiClient.get('/blogs/categories');
}
