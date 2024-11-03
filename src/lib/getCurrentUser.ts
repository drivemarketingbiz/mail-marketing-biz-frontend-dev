"use server"

import { cookies } from 'next/headers'

export interface User {
   id: string;
   email: string;
   googleId: string;
   firstName: string;
   lastName: string;
   picture: string;
   activeSubscriptionId: string | null;
   lastLoginAt: string;
   emailVerifiedAt: string;
   createdAt: string;
   updatedAt: string;
}

const getCurrentUser = async () => {
   const cookieStore = cookies()

   const authToken = cookieStore.get('authToken')?.value

   if (!authToken) {
      return null
   }

   const response = await fetch(`${process.env.API_URL}/users/me`, {
      headers: {
         Authorization: `Bearer ${authToken}`
      }
   })

   if (!response.ok) {
      return null
   }

   const reqResponse = await response.json()

   console.log(reqResponse);

   return reqResponse.data as User
}

export { getCurrentUser }