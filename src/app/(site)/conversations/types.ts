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
   contactId?: string;
   contact?: {
      id: string;
      name: string;
      email: string;
      phoneNumber?: string;
   };
}

export interface Submission {
   id: string;
   data: {
      fields: Record<string, any>;
   };
}

export interface Message {
   id: string;
   content: string;
   direction: 'inbound' | 'outbound';
   createdAt: string;
   twilioStatus: string;
   senderIdentifier?: string;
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