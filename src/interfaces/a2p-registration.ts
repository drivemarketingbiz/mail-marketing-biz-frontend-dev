export interface A2PRegistrationResponse {
   id: string;
   userId: string;
   profileNeedsData: any;
   customerProfileData: any;
   businessDetailsData: any;
   businessAddressData: any;
   brandRegistrationData: any;
   campaignRegistrationData: any;
   isProfileNeedsCompleted: boolean;
   isCustomerProfileCompleted: boolean;
   isBusinessDetailsCompleted: boolean;
   isBusinessAddressCompleted: boolean;
   isReviewSubmitCompleted: boolean;
   isBrandRegistrationCompleted: boolean;
   isCampaignRegistrationCompleted: boolean;
   twilioCustomerProfileSid: string;
   twilioBrandSid: string;
   twilioCampaignSid: string;
   twilioMessagingServiceSid: string;
   brandRegistrationStatus: string;
   brandRegistrationError: string;
   campaignRegistrationStatus: string;
   campaignRegistrationError: string;
   status: string;
   createdAt: string;
   updatedAt: string;
} 