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

export async function sendMerchantForgotOtp({ identifier }) {
  return apiClient.post('/merchants/forgot-password/send-otp', { identifier });
}

export async function verifyMerchantForgotOtp({ identifier, otp }) {
  return apiClient.post('/merchants/forgot-password/verify-otp', { identifier, otp });
}

export async function resetMerchantPassword({ identifier, otp, new_password }) {
  return apiClient.post('/merchants/forgot-password/reset', {
    identifier,
    otp,
    new_password,
  });
}

export async function changeMerchantPasswordApi({ current_password, new_password }) {
  return apiClient.put('/merchants/change-password', {
    current_password,
    new_password,
  });
}
