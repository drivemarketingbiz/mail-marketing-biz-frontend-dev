import axios from 'axios';
import { cookies } from 'next/headers';

export async function serverApi<T>(url: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET', data?: any): Promise<T> {
   const cookieStore = cookies();
   const token = cookieStore.get('authToken')?.value;

   const response = await axios({
      url: `${process.env.API_URL}${url}`,
      method,
      data,
      headers: {
         Authorization: token ? `Bearer ${token}` : undefined,
      },
   });

   return response.data;
}