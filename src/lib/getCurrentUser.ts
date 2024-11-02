"use server"

import { cookies } from 'next/headers'

export interface User {
   id: number;
   email: string;
   googleId?: string;
   firstName: string;
   lastName: string;
   picture?: string;
   magicLinkToken?: string;
   magicLinkExpiry?: Date;
   createdAt: Date;
   updatedAt: Date;
}

const getCurrentUser = async () => {
   const cookieStore = cookies()

   const userId = cookieStore.get('userId')?.value
   const authToken = cookieStore.get('authToken')?.value

   if (!userId || !authToken) {
      return null
   }

   const response = await fetch(`${process.env.API_URL}/users/${userId}`, {
      headers: {
         Authorization: `Bearer ${authToken}`
      }
   })

   if (!response.ok) {
      return null
   }

   const reqResponse = await response.json()

   return reqResponse.data as User
}

export { getCurrentUser }