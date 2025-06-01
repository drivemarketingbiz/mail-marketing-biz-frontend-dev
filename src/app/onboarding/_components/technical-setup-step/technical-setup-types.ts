export interface SMSEmailSetup {
   phoneNumber: string;
   isPhoneNumberGenerated: boolean;
   isA2PRegistered: boolean;
   a2pRegistrationStatus: string;
   emailProvider: string;
   emailAddress: string;
   isEmailConnected: boolean;
   selectedEmailConnectionId: string;
}

export interface MetaAdsConnection {
   facebookAccountId: string;
   adAccountId: string;
   isConnected: boolean;
   businessName: string;
   accessToken: string;
}

export interface TechnicalSetupFormData {
   smsEmail: SMSEmailSetup;
   metaAds: MetaAdsConnection;
}

export interface Question {
   id: string;
   question: string;
   subtitle?: string;
   type: "sms-email" | "meta-ads";
}

export const smsProvider = {
   name: "Twilio",
   id: "twilio",
   description: "Industry-leading SMS service with global coverage and reliable delivery",
   a2pRequired: true
};

export const emailProviders = [
   {
      name: "Gmail",
      id: "gmail",
      description: "Connect your Gmail account",
      connectUrl: "https://accounts.google.com/oauth/authorize",
      icon: "gmail"
   },
   {
      name: "Outlook",
      id: "outlook",
      description: "Connect your Outlook/Hotmail account",
      connectUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
      icon: "outlook"
   },
   {
      name: "Yahoo Mail",
      id: "yahoo",
      description: "Connect your Yahoo Mail account",
      connectUrl: "https://api.login.yahoo.com/oauth2/request_auth",
      icon: "yahoo"
   },
   {
      name: "Other",
      id: "other",
      description: "Custom email provider",
      connectUrl: "",
      icon: "mail"
   }
];

export const questions: Question[] = [
   {
      id: "sms-email",
      question: "Setup SMS & Email",
      subtitle: "Configure your Twilio SMS service and connect your email accounts for seamless communication",
      type: "sms-email"
   },
   {
      id: "meta-ads",
      question: "Connect Meta Ads",
      subtitle: "Link your Facebook Ads account to manage and optimize your advertising campaigns",
      type: "meta-ads"
   }
]; 