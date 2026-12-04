import apiClient from './apiClient';

export async function resolveSeoPathApi(path) {
  return apiClient.get('/seo/resolve-path', {
    params: { path },
  });
}

export async function getFooterContextApi(params = {}) {
  return apiClient.get('/seo/footer-context', { params });
}
