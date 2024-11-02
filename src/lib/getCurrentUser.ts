"use server"

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation';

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

   const authToken = cookieStore.get('authToken')?.value

   if (!authToken) {
      redirect('/sign-in')
   }

   const response = await fetch(`${process.env.API_URL}/users/me`, {
      headers: {
         Authorization: `Bearer ${authToken}`
      }
   })

   if (!response.ok) {
      redirect('/sign-in')
   }

   const reqResponse = await response.json()

   return reqResponse.data as User
}

export { getCurrentUser }