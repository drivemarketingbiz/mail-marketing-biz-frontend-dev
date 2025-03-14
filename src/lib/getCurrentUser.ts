export interface User {
   id: string;
   email: string;
   googleId: string;
   firstName: string;
   lastName: string;
   picture: string;
   phoneNumber?: string;
   receiveLeadSmsNotifications: boolean;
   activeSubscriptionId: string | null;
   lastLoginAt: string;
   emailVerifiedAt: string;
   createdAt: string;
   updatedAt: string;
   activeTeam?: {
      id: string;
      name: string;
      role: string;
      ownerId: string;
      isOwner: boolean;
   };
}