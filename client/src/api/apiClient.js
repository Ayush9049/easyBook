import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'easybook_token';
export const USER_STORAGE_KEY = 'easybook_user';

function resolveBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
  if (raw === '/api' || raw.endsWith('/api')) {
    return raw;
  }
  return `${raw}/api`;
}

const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
