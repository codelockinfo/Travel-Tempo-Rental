import apiClient from './apiClient';

export async function fetchPublicVehicleTypes() {
  return apiClient.get('/vehicle-types');
}
