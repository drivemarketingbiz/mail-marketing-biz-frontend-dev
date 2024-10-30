export interface Email {
   id: string;
   name: string;
   host: string;
   port: number;
   username: string;
   domainName: string;
   secure: boolean;
   isDefault: boolean;
   isActive: boolean;
   isDomainVerified: boolean;
   allowedEmails: string[] | null;
   lastErrorMessage: string | null;
   lastTestedAt: string;
   createdAt: string;
   updatedAt: string;
}