export interface Email {
   id: string;
   name: string;
   username: string;
   provider: string;
   host: string;
   port: number;
   domainName: string;
   isDomainVerified: boolean;
   isDefault: boolean;
} 