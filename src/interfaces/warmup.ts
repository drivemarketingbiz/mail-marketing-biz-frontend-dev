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
   overallDeliveryRate: number;
   overallOpenRate: number;
   overallReplyRate: number;
   averageSpamScore: number;
   domainMetrics: DomainMetrics[];
   timeBasedMetrics: TimeBasedMetrics[];
} 