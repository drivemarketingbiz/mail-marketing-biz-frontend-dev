export interface Conversation {
   id: string;
   createdAt: string;
   updatedAt: string;
   isActive: boolean;
   userId: string;
   formSubmissionId: string;
   formSubmission: FormSubmission;
   phoneNumber: string;
   twilioConversationSid: string;
}

interface FormSubmission {
   id: string;
   formId: string;
   data: FormSubmissionData;
   submittedAt: string;
}

interface FormSubmissionData {
   [key: string]: string | string[] | boolean | number;
}

export interface Message {
   id: string;
   conversationId: string;
   content: string;
   direction: "inbound" | "outbound";
   senderIdentifier: string | null;
   sentAt: string;
   twilioMessageId: string;
   twilioStatus: string;
}

export interface Prospect {
   id: string;
   name: string;
   email: string;
   phone: string;
   company: string;
   location: string;
   avatar?: string;
   formSubmitted: string;
   submissionDate: Date;
   source?: string;
   status?: string;
   tags?: string[];
   customFields?: Record<string, string>;
}

export interface ConversationState {
   conversations: Conversation[];
   activeConversation: string | null;
   messages: Record<string, Message[]>;
   isLoading: boolean;
   isLoadingMessages: boolean;
   error: string | null;
}

export interface ApiError {
   message: string;
   status?: number;
} 