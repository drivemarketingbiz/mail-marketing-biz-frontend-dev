import { cookies } from 'next/headers';
import { UserPreferences } from '@/hooks/use-theme-preferences';
import { Response } from '@/interfaces/response';

export async function getUserPreferencesServer(): Promise<UserPreferences | null> {
   try {
      const cookieStore = cookies();
      const authToken = cookieStore.get('authToken')?.value;

      if (!authToken) {
         return null;
      }

      // Get team context if available
      const activeTeamId = cookieStore.get('activeTeamId')?.value;

      const headers: Record<string, string> = {
         'Authorization': `Bearer ${authToken}`,
         'Content-Type': 'application/json',
      };

      // Add team context header if available
      if (activeTeamId && activeTeamId !== '') {
         headers['ActiveTeamId'] = activeTeamId;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/preferences`, {
         headers,
         cache: 'no-store', // Don't cache this to ensure fresh data
      });

      if (!response.ok) {
         console.error(`Failed to fetch user preferences: ${response.status} ${response.statusText}`);
         return null;
      }

      const data: Response<UserPreferences> = await response.json();
      return data.data;
   } catch (error) {
      console.error('Error fetching user preferences server-side:', error);
      return null;
   }
} 