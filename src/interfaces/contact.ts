export interface ContactStatus {
   id: string;
   name: string;
   color: string;
   createdAt: string;
   updatedAt: string;
}

export interface Contact {
   id: string;
   name: string;
   email: string;
   isVerified: boolean;
   phoneNumber?: string;
   contactList: {
      id: string;
      name: string;
   };
   status?: ContactStatus;
   createdAt: string;
} 