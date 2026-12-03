import apiClient from './apiClient';

export async function fetchPublicSiteSettings() {
  return apiClient.get('/settings');
}
