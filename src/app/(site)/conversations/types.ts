export interface Conversation {
   id: string;
   createdAt: string;
   updatedAt: string;
   isActive: boolean;
   userId: string;
   formSubmissionId: string;
   formSubmission: Submission;
   phoneNumber: string;
   twilioConversationSid: string;
   latestMessage?: Message;
   contactData?: {
      name?: string;
      email?: string;
      contactId?: string;
   };
}

export interface Submission {
   id: string;
   formId: string;
   data: {
      fields: {
         [key: string]: {
            type: string;
            value: string | string[] | boolean | number;
         }
      }
      raw: {
         [key: string]: {
            type: string;
            value: string | string[] | boolean | number;
         }
      };
   };
   submittedAt: string;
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