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