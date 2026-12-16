import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'open_path_token';
export const USER_STORAGE_KEY = 'open_path_user';

const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
