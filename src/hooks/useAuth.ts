import { getCookie } from 'cookies-next';
import { useEffect, useState } from 'react';

export function useAuth() {
   const [token, setToken] = useState<string | null>(null);

   useEffect(() => {
      // Get the token from cookies
      const authToken = getCookie('authToken');
      setToken(authToken?.toString() || null);
   }, []);

   return { token };
} 