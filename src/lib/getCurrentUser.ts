export interface User {
   id: string;
   email: string;
   googleId: string;
   firstName: string;
   lastName: string;
   picture: string;
   phoneNumber?: string;
   receiveLeadSmsNotifications: boolean;
   timezone: string;
   activeSubscriptionId: string | null;
   lastLoginAt: string;
   emailVerifiedAt: string;
   globalRole?: 'super_admin' | 'admin' | 'user';
   isSuspended?: boolean;
   suspendedAt?: string;
   suspendedReason?: string;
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