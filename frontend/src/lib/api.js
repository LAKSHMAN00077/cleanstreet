import axios from 'axios';
import { logger } from './logger';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({ baseURL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cleanstreet_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    logger.warn('api_request_failed', { url: error.config?.url, status });
    if (status === 401 && !error.config?.url?.includes('/auth/')) {
      localStorage.removeItem('cleanstreet_token');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);
