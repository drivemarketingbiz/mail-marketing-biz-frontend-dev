import axios from 'axios';
import { getCookie } from 'cookies-next';

const api = axios.create({
   baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use((config) => {
   const token = getCookie('authToken');
   if (token) {
      config.headers.Authorization = `Bearer ${token}`;
   }
   return config;
}, (error) => {
   return Promise.reject(error);
});

api.interceptors.response.use(
   (response) => response,
   async (error) => {
      const originalRequest = error.config;
      if (error.response.status === 401 && !originalRequest._retry) {
         originalRequest._retry = true;
         // Here you can implement token refresh logic if needed
         // For now, we'll just redirect to login
         window.location.href = '/auth/login';
      }
      return Promise.reject(error);
   }
);

export default api;