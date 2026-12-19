import apiClient from './apiClient.js';

export const loginUser = (credentials) => apiClient.post('/auth/login', credentials);
export const registerUser = (payload) => apiClient.post('/auth/register', payload);
export const getCurrentUser = () => apiClient.get('/auth/me');
