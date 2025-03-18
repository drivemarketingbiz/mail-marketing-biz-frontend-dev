export interface TwilioCredentials {
   id?: string;
   accountSid?: string;
   authToken?: string;
   phoneNumber?: string;
   subAccountSid?: string;
   isSubAccount?: boolean;
   isActive?: boolean;
   createdAt?: Date;
   a2pRegistration?: {
      status: string;
      isCompleted: boolean;
      campaignRegistrationStatus?: string;
   };
}

export interface A2PRegistration {
   isRegistered?: boolean;
   status?: 'pending' | 'approved' | 'rejected' | 'incomplete';
   businessType?: 'US/Canada' | 'Other';
   hasEIN?: boolean;
   ein?: string;
   hasSecondaryProfile?: boolean;
   businessDetails?: BusinessDetails;
   authorizedRepresentative?: AuthorizedRepresentative;
   brandSubmitted?: boolean;
   companyType?: string;
   brandType?: string;
   campaignUseCase?: string;
   messagingService?: string;
   campaignDescription?: string;
   sampleMessages?: string[];
   messageContents?: {
      includesPhoneNumbers?: boolean;
      includesLinks?: boolean;
   };
   endUserConsent?: string;
   keywords?: string[];
   optInMessage?: string;
}

export interface BusinessDetails {
   legalBusinessName?: string;
   businessType?: string;
   registrationNumber?: string;
   industry?: string;
   websiteUrl?: string;
   regionsOfOperation?: string;
   businessAddress?: string;
}

export interface AuthorizedRepresentative {
   name?: string;
   email?: string;
   phone?: string;
   title?: string;
}
