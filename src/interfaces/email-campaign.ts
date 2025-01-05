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

export interface EmailSequenceStep {
   id: string;
   subject: string;
   body: string;
   waitDuration: number; // Duration in hours to wait after previous email
   order: number;
}

export interface EmailCampaign {
   id: string;
   name: string;
   domain: string;
   fromEmail: string;
   replyToEmail: string;
   senderName: string;
   steps: EmailSequenceStep[];
   status: EmailCampaignStatus;
   scheduledFor: Date;
   stopOnReply: boolean; // New field to control sequence stopping on reply
   totalRecipients: number;
   emailsSent: number;
   emailsFailed: number;
   createdAt: Date;
   updatedAt: Date;
   scrapingJob: ScrapingJob
} 