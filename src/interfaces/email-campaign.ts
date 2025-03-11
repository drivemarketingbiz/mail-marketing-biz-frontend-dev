import { ContactList } from "./job";

export enum EmailCampaignStatus {
   DRAFT = "draft",
   SCHEDULED = "scheduled",
   ACTIVE = "active",
   COMPLETED = "completed",
   FAILED = "failed",
   CANCELLED = "cancelled",
   PAUSED = "paused",
}

export interface SMSMessage {
   id: string;
   body: string;
   order: number;
}

export interface EmailSequenceStep {
   id: string;
   subject: string;
   body: string;
   waitDuration: number;
   order: number;
   smsEnabled: boolean;
   smsMessages: SMSMessage[];
}

export interface EmailDelivery {
   id: string;
   recipientEmail: string;
   status: string;
   sentAt: string | null;
   hasReplied: boolean;
   nextStepScheduledFor: string | null;
   sequenceStopped: boolean;
   currentStep: number;
   errorMessage: string | null;
   messageId: string | null;
   repliedAt: string | null;
   replyMessageId: string | null;
   recipient?: {
      id: string;
      email: string;
      phoneNumber: string | null;
      firstName: string | null;
      lastName: string | null;
   };
}

export interface EmailCampaign {
   id: string;
   name: string;
   domain: string;
   fromEmails: string[];
   replyToEmail: string;
   senderName: string;
   steps: EmailSequenceStep[];
   status: EmailCampaignStatus;
   scheduledFor: string | null;
   stopOnReply: boolean;
   totalRecipients: number;
   emailsSent: number;
   emailsFailed: number;
   createdAt: string;
   updatedAt: string;
   contactList: ContactList;
   errorMessage?: string;
   deliveries: EmailDelivery[];
   startImmediately: boolean;
   dailyLimit: number | null;
   dailyEmailsSent: number;
   lastDailyReset: string | null;
   smsOnly: boolean;
} 