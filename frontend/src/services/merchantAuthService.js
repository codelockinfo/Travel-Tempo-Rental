import apiClient from './apiClient';

export async function loginMerchant({ identifier, password }) {
  return apiClient.post('/merchants/login', { identifier, password });
}

export async function registerMerchant(payload) {
  return apiClient.post('/merchants/register', payload);
}

export async function fetchMerchantProfile() {
  return apiClient.get('/merchants/me');
}
