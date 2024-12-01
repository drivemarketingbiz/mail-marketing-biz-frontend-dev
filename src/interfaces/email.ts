export interface Email {
   id: string;
   name: string;
   // SMTP Config
   smtpHost: string;
   smtpPort: number;
   smtpUsername: string;
   // IMAP Config
   imapHost: string;
   imapPort: number;
   imapUsername: string;
   domainName: string;
   senderEmail: string;
   secure: boolean;
   isDefault: boolean;
   isActive: boolean;
   isDomainVerified: boolean;
   lastErrorMessage: string | null;
   lastTestedAt: string;
   createdAt: string;
   updatedAt: string;
}