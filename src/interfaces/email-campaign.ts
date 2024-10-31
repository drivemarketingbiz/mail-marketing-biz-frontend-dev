import { ScrapingJob } from "./job";

export enum EmailCampaignStatus {
   DRAFT = "draft",
   SCHEDULED = "scheduled",
   IN_PROGRESS = "in_progress",
   COMPLETED = "completed",
   FAILED = "failed",
   CANCELLED = "cancelled",
   PAUSED = "paused",
}

export interface EmailCampaign {
   id: string;
   name: string;
   domain: string;
   fromEmail: string;
   replyToEmail: string;
   senderName: string;
   subject: string;
   body: string;
   status: EmailCampaignStatus;
   scheduledFor: Date;
   totalRecipients: number;
   emailsSent: number;
   emailsFailed: number;
   createdAt: Date;
   updatedAt: Date;
   scrapingJob: ScrapingJob
} 