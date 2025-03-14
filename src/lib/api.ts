import axios from 'axios';
import { getCookie } from 'cookies-next';

const api = axios.create({
   baseURL: process.env.NEXT_PUBLIC_API_URL,
   withCredentials: true,
   headers: {
      'Content-Type': 'application/json',
   },
});

api.interceptors.request.use((config) => {
   const token = getCookie('authToken');

   const activeTeamId = getCookie('activeTeamId');
   const savedAccount = localStorage.getItem('activeAccount');
   let teamIdFromStorage = null;

   if (savedAccount) {
      try {
         const parsedAccount = JSON.parse(savedAccount);
         if (parsedAccount.type === 'team') {
            teamIdFromStorage = parsedAccount.id;
         }
      } catch (e) {
         console.error('Failed to parse saved account', e);
      }
   }

   if (token) {
      config.headers.Authorization = `Bearer ${token}`;
   }

   const finalTeamId = activeTeamId || teamIdFromStorage;
   if (finalTeamId && finalTeamId !== '') {
      config.headers.ActiveTeamId = finalTeamId;
      console.log('Set ActiveTeamId header to:', finalTeamId);
   }

   return config;
}, (error) => {
   console.error('API Request Error:', error);
   return Promise.reject(error);
});

api.interceptors.response.use(
   (response) => response,
   async (error) => {
      console.error('API Response Error:', error.message);
      if (error.response) {
         console.error('Status:', error.response.status);
         console.error('Data:', error.response.data);
      }

      if (error.response?.status === 401) {
         console.log('Unauthorized access, redirecting to login');
      }

      return Promise.reject(error);
   }
);

export default api;