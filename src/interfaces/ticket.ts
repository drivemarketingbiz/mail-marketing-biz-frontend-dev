export enum TicketSeverity {
   LOW = 'low',
   MEDIUM = 'medium',
   HIGH = 'high',
   CRITICAL = 'critical'
}

export enum TicketStatus {
   OPEN = 'open',
   IN_PROGRESS = 'in_progress',
   RESOLVED = 'resolved',
   CLOSED = 'closed',
   IGNORED = 'ignored'
}

export enum TicketCategory {
   VALIDATION_ERROR = 'validation_error',
   AUTHENTICATION_ERROR = 'authentication_error',
   AUTHORIZATION_ERROR = 'authorization_error',
   DATABASE_ERROR = 'database_error',
   EXTERNAL_API_ERROR = 'external_api_error',
   EMAIL_ERROR = 'email_error',
   SMS_ERROR = 'sms_error',
   FILE_PROCESSING_ERROR = 'file_processing_error',
   SCRAPING_ERROR = 'scraping_error',
   BILLING_ERROR = 'billing_error',
   INTEGRATION_ERROR = 'integration_error',
   QUEUE_ERROR = 'queue_error',
   RATE_LIMIT_ERROR = 'rate_limit_error',
   TIMEOUT_ERROR = 'timeout_error',
   UNKNOWN_ERROR = 'unknown_error',
   BUG_REPORT = 'bug_report',
   FEATURE_REQUEST = 'feature_request',
   SUPPORT_REQUEST = 'support_request',
   ACCOUNT_ISSUE = 'account_issue',
   BILLING_INQUIRY = 'billing_inquiry',
   TECHNICAL_ISSUE = 'technical_issue',
   OTHER = 'other',
}

export enum TicketSource {
   API = 'api',
   WORKER = 'worker',
   SCHEDULER = 'scheduler',
   WEBHOOK = 'webhook',
   ADMIN = 'admin',
   SYSTEM = 'system',
   USER = 'user',
   SUPPORT_FORM = 'support_form',
   EMAIL = 'email',
   CHAT = 'chat',
}

export enum TicketType {
   USER = 'user',
   SYSTEM = 'system'
}

export interface TicketComment {
   id: string;
   ticketId: string;
   content: string;
   authorId?: string;
   authorName?: string;
   isSystem: boolean;
   createdAt: Date;
}

export interface TicketAttachment {
   id: string;
   ticketId: string;
   fileName: string;
   filePath: string;
   fileSize: number;
   mimeType: string;
   createdAt: Date;
}

export interface Ticket {
   id: string;
   title: string;
   description: string;
   severity: TicketSeverity;
   status: TicketStatus;
   category: TicketCategory;
   source: TicketSource;
   type: TicketType;
   userId?: string;
   user?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      globalRole?: string;
      createdAt: Date;
   };
   endpoint?: string;
   method?: string;
   userAgent?: string;
   ipAddress?: string;
   stackTrace?: string;
   context?: Record<string, any>;
   requestData?: Record<string, any>;
   responseData?: Record<string, any>;
   httpStatusCode?: number;
   errorCode?: string;
   fingerprint: string;
   occurrenceCount: number;
   lastOccurredAt?: Date;
   resolvedAt?: Date;
   resolvedBy?: string;
   resolutionNotes?: string;
   isEscalated: boolean;
   escalatedAt?: Date;
   notificationSent: boolean;
   module?: string;
   service?: string;
   version?: string;
   environment?: string;
   createdAt: Date;
   updatedAt: Date;
   comments?: TicketComment[];
   attachments?: TicketAttachment[];
}

export interface TicketFilters {
   status?: string[];
   severity?: string[];
   category?: string[];
   source?: string[];
   type?: string[];
   userId?: string;
   dateFrom?: Date;
   dateTo?: Date;
   search?: string;
   limit?: number;
   offset?: number;
}

export interface TicketAnalytics {
   totalTickets: number;
   openTickets: number;
   criticalTickets: number;
   averageResolutionTime: number;
   topCategories: Array<{ category: string; count: number }>;
   trendData: Array<{ date: string; count: number }>;
   severityDistribution: Record<string, number>;
}

export interface CreateTicketRequest {
   title: string;
   description: string;
   category: TicketCategory;
   severity?: TicketSeverity;
   type?: TicketType;
}

export interface ResolveTicketRequest {
   notes?: string;
   resolvedBy: string;
}

export interface AddCommentRequest {
   content: string;
} 