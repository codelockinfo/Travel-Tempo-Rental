import apiClient from './apiClient';

export async function fetchApiHealth() {
  return apiClient.get('/health');
}
