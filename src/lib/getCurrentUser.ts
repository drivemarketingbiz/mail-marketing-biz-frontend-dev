import { cookies } from 'next/headers';
import { UserProfile } from '@/types';
import { API_ENDPOINTS } from './apiEndpoints';
import { serverApi } from './serverApi';

export async function getCurrentUser(): Promise<UserProfile | null> {
   const cookieStore = cookies();
   const token = cookieStore.get('authToken')?.value;

   if (!token) {
      return null;
   }

   try {
      const user = await serverApi<UserProfile>(API_ENDPOINTS.CURRENT_USER);
      return user;
   } catch (error) {
      console.error('Failed to fetch current user:', error);
      return null;
   }
}