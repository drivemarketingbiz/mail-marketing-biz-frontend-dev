export enum WarmupStatus {
   PENDING = "pending",
   ACTIVE = "active",
   PAUSED = "paused",
   COMPLETED = "completed",
   FAILED = "failed",
}

export interface WarmupConfig {
   id: string;
   name: string;
   emailConnectionId: string;
   fromEmail: string;
   startingVolume: number;
   targetVolume: number;
   increasePercentage: number;
   subjectTemplates?: string[];
   bodyTemplates?: string[];
   customSignature?: string;
   templateVariables?: Record<string, string[]>;
   status: WarmupStatus;
   currentVolume: number;
   createdAt: Date;
   updatedAt: Date;
   ditLeadData?: {
      success: boolean;
      data: {
         warmingData: {
            maximumSendPerDay: number;
            dailyLimit: number;
            increasePerDay: number;
            replyRate: number;
            scheduledToday: number;
            sentToday: number;
            repliesNeeded: number;
            repliesReceived: number;
            isActive: boolean;
            dateStarted: string;
            pullFromSpam: number;
            receivedToday: number;
            repliesSent: number;
         };
      };
   };
   currentDailyVolume: number;
   totalEmailsSent: number;
   totalOpens: number;
   totalReplies: number;
}

export interface DomainMetrics {
   domain: string;
   deliveryRate: number;
   openRate: number;
   replyRate: number;
   spamScore: number;
   bounceRate: number;
}

export interface TimeBasedMetrics {
   date: string;
   emailsSent: number;
   emailsOpened: number;
   emailsReplied: number;
   averageSpamScore: number;
}

export interface WarmupAnalytics {
   pullFromSpam: number;
   receivedToday: number;
   repliesReceived: number;
   repliesSent: number;
   sentToday: number;
}
