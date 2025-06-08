export enum CampaignObjective {
   COLD_EMAIL = 'Cold Email',
   WELCOME_CAMPAIGN = 'Welcome Campaign',
   BUILD_BRAND_AWARENESS = 'Build brand awareness by keeping your name top of mind',
   GENERATE_LEADS = 'Generate leads by capturing prospect contact information',
   DRIVE_SALES_CONVERSIONS = 'Drive sales and conversions with special offers or product launches',
   NURTURE_PROSPECTS = 'Nurture prospects through welcome series and educational content',
   INCREASE_CUSTOMER_RETENTION = 'Increase customer retention and loyalty with ongoing value adds',
   UPSELL_CROSS_SELL = 'Upsell or cross sell complementary products or services',
   PROMOTE_EVENTS = 'Promote events, webinars or in-store visits',
   COLLECT_FEEDBACK = 'Collect customer feedback and survey responses',
   RE_ENGAGE_INACTIVE = 'Re-engage inactive subscribers with win-back offers',
   EDUCATE_AUDIENCE = 'Educate your audience with how-to guides, tips and industry insights'
}

export enum CampaignTone {
   PROFESSIONAL = 'Professional',
   FRIENDLY = 'Friendly',
   CASUAL = 'Casual',
   URGENT = 'Urgent',
   ENTHUSIASTIC = 'Enthusiastic',
   EMPATHETIC = 'Empathetic',
   AUTHORITATIVE = 'Authoritative',
   CONVERSATIONAL = 'Conversational',
   INSPIRATIONAL = 'Inspirational',
   HUMOROUS = 'Humorous'
}

export interface GenerateCampaignRequest {
   objective: CampaignObjective;
   tone?: CampaignTone;
   additionalContext?: string;
}

export interface CampaignStep {
   stepNumber: number;
   waitDuration: number;
   subject: string;
   body: string;
   smsMessage: string;
}

export interface GeneratedCampaignContent {
   campaignName: string;
   senderName: string;
   steps: CampaignStep[];
   recommendations: {
      scheduleType: string;
      dailyLimit: number;
      stopOnReply: boolean;
      bestTimeToSend: string;
      tips: string[];
   };
}

export interface GenerateCampaignResponse {
   success: boolean;
   data: GeneratedCampaignContent;
   processingTimeMs: number;
   timestamp: string;
   hasSmsCapability?: boolean;
   hasOnboardingContext?: boolean;
} 