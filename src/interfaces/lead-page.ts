export interface LeadPageSEO {
   title?: string;
   description?: string;
   keywords?: string[];
   ogImage?: string;
   canonical?: string;
}

export interface LeadPageSettings {
   customCSS?: string;
   favicon?: string;
   analytics?: {
      googleAnalyticsId?: string;
      facebookPixelId?: string;
      trackingCode?: string;
   };
   redirectSettings?: {
      enabled: boolean;
      url?: string;
      delay?: number;
   };
   passwordProtection?: {
      enabled: boolean;
      password?: string;
   };
}

export interface LeadPageTheme {
   primaryColor: string;
   secondaryColor: string;
   backgroundColor: string;
   textColor: string;
   fontFamily: string;
   customFonts?: string[];
}

export enum LeadPageStatus {
   DRAFT = 'draft',
   PUBLISHED = 'published',
   ARCHIVED = 'archived',
   PAUSED = 'paused',
}

export interface LeadPageElement {
   id: string;
   type: string;
   config: any;
   position: {
      order: number;
   };
   styles: any;
}

export interface LeadPage {
   id: string;
   title: string;
   description?: string;
   slug: string;
   status: LeadPageStatus;
   seo: LeadPageSEO;
   settings: LeadPageSettings;
   theme: LeadPageTheme;
   thumbnailUrl?: string;
   userId: string;
   elements: LeadPageElement[];
   viewCount: number;
   submissionCount: number;
   conversionRate: number;
   publishedAt?: Date;
   lastEditedAt?: Date;
   createdAt: Date;
   updatedAt: Date;
}

export interface LeadPagesResponse {
   pages: LeadPage[];
   total: number;
   totalPages: number;
} 