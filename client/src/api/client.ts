import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Global error handling can be done here (e.g. toasts)
    console.error('API Error:', error.response?.data?.message || error.message);
    return Promise.reject(error);
  }
);
