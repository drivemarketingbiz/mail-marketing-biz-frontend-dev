import { ContactSource } from "@/types";

export enum ScrapingStatus {
   COMPLETED = "completed",
   PENDING = "pending",
   FAILED = "failed",
   ACTIVE = "active",
   PAUSED = "paused"
}

export enum ScrapingMethod {
   USERNAME = "username",
   POST = "post",
   BULK_URLS = "bulk-urls",
   CSV_UPLOAD = "csv-upload"
}

export enum ScrapingType {
   INSTAGRAM = "instagram",
   LINKEDIN = "linkedin",
   TWITTER = "twitter"
}

export interface LinkedinMetadata {
   company: string;
   country: string;
   position: string;
   linkedin: string;
}

export interface Contact {
   id: string;
   name: string;
   email: string;
   isVerified: boolean;
   source: ContactSource;
   phoneNumber: string | null;
   linkedinMetadata?: {
      position?: string;
      company?: string;
      country?: string;
      linkedin?: string;
   };
   metadata?: Record<string, any>;
   notes?: string;
   contactNotes?: ContactNote[];
}

export interface ContactNote {
   id: string;
   content: string;
   createdAt: string;
   createdBy: {
      id: string;
      name: string;
   };
}

export interface ScrapingJob {
   id: string;

   username: string;
   method: ScrapingMethod;
   type: ScrapingType;
   scrapLimit: string;
   postLink: string;
   searchQuery?: string;

   scrapeFollowers: boolean;
   scrapeFollowing: boolean;
   scrapeComments: boolean;
   scrapeLikes: boolean;

   contactsScraped: number;
   emailsCollected: number;
   verifiedEmails: number;

   status: ScrapingStatus;

   contacts?: Contact[];

   createdAt: string;
   updatedAt: string;

   isContinuous: boolean;
   dailyEmailsScraped: number;
   dailyScrapLimit: string;
   lastDailyReset: string;
   scrapeRate?: number;

   autoVerify: boolean;
   retryCount: number;
}

export enum VerificationStatus {
   PENDING = 'pending',
   IN_PROGRESS = 'in_progress',
   COMPLETED = 'completed',
   FAILED = 'failed',
   CANCELLED = 'cancelled',
   PAUSED = 'paused',
}

export interface VerificationJob {
   id: string;
   bulkVerificationTaskId: string;
   contactList: ContactList;
   status: VerificationStatus;
   totalEmails: number;
   verifiedEmails: number;
   pendingEmailAddresses: null;
   verifiedEmailAddresses: null;
   errorMessage: null;
   createdAt: string;
   updatedAt: string;
}

export interface Username {
   id: string;
   name: string;
   username: string;
   instagramId: string;
   createdAt: string;
   updatedAt: string;
}

export interface ContactList {
   id: string;
   name: string;
   status: "active" | "archived";
   type: "manual" | "scraped";
   contactsCount: number;
   verifiedContactsCount: number;
   contacts: Contact[];
   usernames?: Username[];
   createdAt: string;
   updatedAt: string;
}

export function isScrapingStatus(status: string): status is ScrapingStatus {
   return Object.values(ScrapingStatus).includes(status as ScrapingStatus);
}

export function isScrapingType(type: string): type is ScrapingType {
   return Object.values(ScrapingType).includes(type as ScrapingType);
}

export function isScrapingMethod(method: string): method is ScrapingMethod {
   return Object.values(ScrapingMethod).includes(method as ScrapingMethod);
}
