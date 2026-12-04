import apiClient from './apiClient';

export function submitContactInquiry(payload) {
  return apiClient.post('/inquiries', payload);
}
